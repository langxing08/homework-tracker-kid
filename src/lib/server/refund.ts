/**
 * Refund engine (design/08 §4, owner finalized 2026-09-24):
 *   refund = paid − fee − days_used × daily_rate (daily_rate = paid / period_days)
 * Eligibility: within 7 days of FIRST payment of the CURRENT subscription,
 * once per workspace lifetime, first charge only (renewals excluded).
 * A successful refund immediately downgrades to free/read-only and cancels the
 * PayPal subscription explicitly (refunds do not stop future charges).
 */
import { cancelSubscription, getSubscription, listSubscriptionTransactions, refundSale } from './paypal';

export const REFUND_WINDOW_DAYS = 7;
const DAY_MS = 86_400_000;

export interface RefundQuote {
  eligible: true;
  saleId: string;
  paid: number;
  fee: number;
  daysUsed: number;
  periodDays: number;
  dailyRate: number;
  refundAmount: number;
}
export interface RefundIneligible { eligible: false; reason: 'no_subscription' | 'not_first_charge' | 'window_expired' | 'already_refunded' | 'paypal_error'; }

export function periodDaysOf(startIso: string, endIso: string): number {
  const s = Date.parse(startIso);
  const e = Date.parse(endIso);
  if (!isFinite(s) || !isFinite(e) || e <= s) return 30;
  return Math.max(1, Math.round((e - s) / DAY_MS));
}

/** Whole elapsed days since first charge, minimum 1 — a same-day refund still
 *  counts as one used day (owner rule: no free day on immediate refunds). */
export function wholeDaysUsed(firstChargeIso: string, now = Date.now()): number {
  const t = Date.parse(firstChargeIso);
  if (!isFinite(t)) return 1;
  return Math.max(1, Math.floor((now - t) / DAY_MS) + 1);
}

export function money(n: number): string {
  return (Math.round(n * 100) / 100).toFixed(2);
}

/** Compute the refund quote for a workspace's current subscription. */
export async function quoteRefund(db: D1Database, workspaceId: string, nowOverride?: number): Promise<RefundQuote | RefundIneligible> {
  const sub = await db
    .prepare(`SELECT paypal_subscription_id, status, current_period_start, current_period_end FROM subscription WHERE parent_workspace_id = ?1 AND status IN ('active','cancel_at_period_end')`)
    .bind(workspaceId)
    .first<{ paypal_subscription_id: string | null; status: string; current_period_start: string | null; current_period_end: string | null }>();
  if (!sub?.paypal_subscription_id) return { eligible: false, reason: 'no_subscription' };

  const used = await db
    .prepare(`SELECT 1 AS x FROM refund WHERE workspace_id = ?1 AND status IN ('pending','completed')`)
    .bind(workspaceId)
    .first<{ x: number }>();
  if (used) return { eligible: false, reason: 'already_refunded' };

  const txr = await listSubscriptionTransactions(
    sub.paypal_subscription_id,
    // window: subscription creation → now + 1d margin (PayPal requires both bounds)
    subStartAnchor(sub) ?? new Date(Date.now() - 40 * 86_400_000).toISOString(),
    new Date(Date.now() + 86_400_000).toISOString(),
  );
  if (!txr.ok || !txr.data?.transactions?.length) return { eligible: false, reason: 'paypal_error' };
  // transactions are newest-first: last element = FIRST charge
  const txs = txr.data.transactions.filter((t) => t.status === 'COMPLETED');
  if (!txs.length) return { eligible: false, reason: 'paypal_error' };
  const first = txs[txs.length - 1];
  if (txs.length > 1) return { eligible: false, reason: 'not_first_charge' };

  const daysUsed = wholeDaysUsed(first.time, nowOverride ?? Date.now());
  if (daysUsed - 1 >= REFUND_WINDOW_DAYS) return { eligible: false, reason: 'window_expired' }; // window counts elapsed days; daysUsed is elapsed+1

  // period: current billing period from D1 (charged period), fall back to plan default
  const periodDays = periodDaysOf(
    sub.current_period_start ?? first.time,
    sub.current_period_end ?? new Date(Date.parse(first.time) + 30 * DAY_MS).toISOString(),
  );
  const paid = Number(first.amount_with_breakdown?.gross_amount?.value ?? first.amount?.value);
  const fee = Number(first.amount_with_breakdown?.fee_amount?.value ?? 0); // real fee from breakdown
  const dailyRate = paid / periodDays;
  const refundAmount = Math.max(0, paid - fee - daysUsed * dailyRate);
  return { eligible: true, saleId: first.id, paid, fee, daysUsed, periodDays, dailyRate, refundAmount };
}

function subStartAnchor(sub: { current_period_start: string | null }): string | null {
  return sub.current_period_start ?? null;
}

/** Execute the refund: read real fee from the sale, refund, cancel, downgrade, record. */
export async function executeRefund(
  db: D1Database,
  workspaceId: string,
  nowOverride?: number,
): Promise<{ ok: true; refundAmount: number; saleId: string } | { ok: false; error: RefundIneligible['reason'] | 'paypal_error' | 'db_error' }> {
  const q = await quoteRefund(db, workspaceId, nowOverride);
  if (!q.eligible) return { ok: false, error: q.reason };

  const subId = (await db
    .prepare(`SELECT paypal_subscription_id FROM subscription WHERE parent_workspace_id = ?1 AND status IN ('active','cancel_at_period_end')`)
    .bind(workspaceId)
    .first<{ paypal_subscription_id: string }>())!.paypal_subscription_id;

  // real fee already read from the transaction breakdown; sale details as fallback
  const { getSale } = await import('./paypal');
  const sale = await getSale(q.saleId).catch(() => null);
  const fee = sale?.ok && sale.data?.transaction_fee?.value ? Number(sale.data.transaction_fee.value) : q.fee;
  const refundAmount = Math.max(0, q.paid - fee - q.daysUsed * q.dailyRate);

  // insert pending row; UNIQUE(workspace_id) rejects double-submit (once per lifetime).
  // A previously FAILED attempt doesn't count — clear it so the user can retry.
  await db.prepare(`DELETE FROM refund WHERE workspace_id = ?1 AND status = 'failed'`).bind(workspaceId).run().catch(() => {});
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  try {
    await db
      .prepare(`INSERT INTO refund (id, workspace_id, paypal_subscription_id, sale_id, paid_amount, fee_amount, days_used, daily_rate, period_days, refund_amount, status, created_at, updated_at)
                VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,'pending',?11,?11)`)
      .bind(id, workspaceId, subId, q.saleId, money(q.paid), money(fee), q.daysUsed, money(q.dailyRate), q.periodDays, money(refundAmount), now)
      .run();
  } catch {
    return { ok: false, error: 'already_refunded' };
  }

  // refund the sale
  const rr = await refundSale(q.saleId, { total: money(refundAmount) });
  if (!rr.ok) {
    await db.prepare(`UPDATE refund SET status='failed', updated_at=?2 WHERE id=?1`).bind(id, new Date().toISOString()).run().catch(() => {});
    return { ok: false, error: 'paypal_error' };
  }

  // explicit cancel (refund does NOT stop future charges) — best-effort: if the
  // sub is already CANCELLED (user did it in PayPal first) a 4xx is fine
  await cancelSubscription(subId, 'Refund issued — subscription terminated (7-day policy)').catch(() => {});

  // immediate downgrade to free/read-only (not at period end)
  await db
    .prepare(`UPDATE subscription SET status='expired', pending_annual_subscription_id=NULL, pending_upgrade_tier=NULL, pending_upgrade_expires=NULL, updated_at=?2 WHERE parent_workspace_id=?1`)
    // NOTE: tier has a CHECK(tier IN ('basic','plus')) — 'free' is derived from
    // status='expired' + trial end, never stored (would violate the constraint).
    .bind(workspaceId, new Date().toISOString())
    .run();

  await db
    .prepare(`UPDATE refund SET status='completed', updated_at=?2 WHERE id=?1`)
    .bind(id, new Date().toISOString())
    .run();
  const { recordSubHistory } = await import('./subscription');
  await recordSubHistory(db, workspaceId, { paypalSubscriptionId: subId, tier: 'free', plan: null, status: 'expired', note: `Refunded ${money(refundAmount)} (7-day policy)` });
  return { ok: true, refundAmount, saleId: q.saleId };
}
