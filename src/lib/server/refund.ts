/**
 * Refund engine + Waffo subscription money-ops (payment switch PayPal → Waffo):
 *   refund = paid − fee − days_used × daily_rate (daily_rate = paid / period_days)
 * Eligibility: within 7 days of FIRST payment of the CURRENT subscription,
 * once per workspace lifetime, first charge only (renewals excluded).
 * A successful refund immediately downgrades to free/read-only and cancels the
 * Waffo subscription explicitly (refunds do not stop future charges).
 *
 * Refund terms (aligned with the iish.homes checkout copy, owner spec): money
 * goes back to the ORIGINAL payment method and arrives within 5 business days
 * (REFUND_POLICY — recorded on the refund history note and returned by the
 * refund endpoints). The 7-day window stays the REQUEST window; 5 business
 * days is the settlement timeline.
 *
 * This module also hosts the Waffo REST helpers shared by the six
 * /api/subscription routes (cancel / resume / revise product / top-up order /
 * refund / transactions). They speak the same Bearer-secret REST contract as
 * src/lib/server/waffo.ts — which keeps the hosted-cashier checkout and the
 * webhook RSA verification — and live here because waffo.ts is outside this
 * task's write claims. If the provider's real paths differ, only these
 * helpers change.
 *
 * Provider event contract these calls rely on (checked against the event sets
 * consumed by processWaffoEvent in src/lib/server/subscription.ts):
 *   POST /v1/subscriptions/{id}/cancel → subscription.cancelled (webhook confirms capd)
 *   POST /v1/subscriptions/{id}/resume → subscription.resumed   (inert to entitlements)
 *   PATCH /v1/subscriptions/{id}       → subscription.updated   (inert; renewal confirms money-first)
 *   POST /v1/orders                    → order.paid             (inert; top-up accounting only)
 *   POST /v1/refunds                   → refund.completed       (entitlement OFF via webhook)
 */

export const REFUND_WINDOW_DAYS = 7;
const DAY_MS = 86_400_000;

/** Customer-facing refund terms (iish.homes alignment). */
export const REFUND_POLICY = {
  method: 'original payment method',
  timeline: 'within 5 business days',
} as const;

// ─── Waffo REST helpers (shared by the /api/subscription routes) ───────────

type WaffoJson = Record<string, unknown>;
type WaffoOpResult = { ok: boolean; status: number; data: WaffoJson | null };

async function waffo<T extends WaffoJson = WaffoJson>(
  method: string,
  path: string,
  body?: unknown,
): Promise<WaffoOpResult & { data: T | null }> {
  const secretKey = process.env.WAFFO_SECRET_KEY;
  if (!secretKey) return { ok: false, status: 500, data: null };
  const apiBase = process.env.WAFFO_API_BASE || 'https://api.waffo.com';
  try {
    const res = await fetch(`${apiBase}${path}`, {
      method,
      headers: { authorization: `Bearer ${secretKey}`, 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as T | null;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/** Turn auto-renew off; entitlements run to the end of the paid period. */
export async function waffoCancelSubscription(subscriptionId: string, reason: string): Promise<WaffoOpResult> {
  const r = await waffo('POST', `/v1/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`, { reason });
  if (!r.ok) console.warn(`waffo subscription cancel failed status=${r.status}`);
  return r;
}

/** Restore auto-renew on a cancel_at_period_end subscription before it expires. */
export async function waffoResumeSubscription(subscriptionId: string): Promise<WaffoOpResult> {
  const r = await waffo('POST', `/v1/subscriptions/${encodeURIComponent(subscriptionId)}/resume`);
  if (!r.ok) console.warn(`waffo subscription resume failed status=${r.status}`);
  return r;
}

/** Point a running subscription at another SKU (Basic→Plus direct switch, same cycle). */
export async function waffoReviseSubscriptionProduct(subscriptionId: string, productId: string): Promise<WaffoOpResult> {
  const r = await waffo('PATCH', `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { product_id: productId });
  if (!r.ok) console.warn(`waffo subscription revise failed status=${r.status}`);
  return r;
}

type WaffoTopUpData = { id?: string; hosted_url?: string; checkout_url?: string; url?: string };

/** One-time hosted payment for the annual upgrade top-up (remaining months × $10). */
export async function waffoCreateTopUpOrder(
  workspaceId: string,
  amountUsd: string,
  origin: string,
): Promise<{ ok: boolean; orderId: string | null; topUpUrl: string | null }> {
  const r = await waffo<WaffoTopUpData>('POST', '/v1/orders', {
    amount: { currency: 'USD', value: amountUsd },
    metadata: { workspace_id: workspaceId, purpose: 'upgrade_topup' },
    success_url: `${origin}/checkout?plan=plus&billing=annual&topup=done`,
    cancel_url: `${origin}/checkout?plan=plus&billing=annual`,
  });
  const topUpUrl = r.data?.hosted_url ?? r.data?.checkout_url ?? r.data?.url ?? null;
  if (!r.ok || !topUpUrl) console.warn(`waffo top-up order failed status=${r.status}`);
  return { ok: r.ok && !!topUpUrl, orderId: r.data?.id ?? null, topUpUrl };
}

/** Refund a charge to the original payment method (settles within 5 business days). */
export async function waffoRefundCharge(chargeId: string, amountUsd: string): Promise<WaffoOpResult> {
  const r = await waffo('POST', '/v1/refunds', {
    charge_id: chargeId,
    amount: { currency: 'USD', value: amountUsd },
  });
  if (!r.ok) console.warn(`waffo refund failed status=${r.status}`);
  return r;
}

type WaffoTransaction = {
  id: string;
  status: string;
  amount?: { currency?: string; value?: string };
  fee?: { value?: string };
  created_at: string;
};

/** Charges of a Waffo subscription, newest first. */
export async function waffoListSubscriptionTransactions(
  subscriptionId: string,
): Promise<{ ok: boolean; status: number; data: { transactions: WaffoTransaction[] } | null }> {
  const r = await waffo<{ transactions?: WaffoTransaction[] }>(
    'GET',
    `/v1/subscriptions/${encodeURIComponent(subscriptionId)}/transactions`,
  );
  if (!r.ok) console.warn(`waffo transactions failed status=${r.status}`);
  return {
    ok: r.ok,
    status: r.status,
    data: r.data && Array.isArray(r.data.transactions) ? { transactions: r.data.transactions } : null,
  };
}

// ─── Refund engine ──────────────────────────────────────────────────────────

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
export interface RefundIneligible {
  eligible: false;
  reason: 'no_subscription' | 'not_first_charge' | 'window_expired' | 'already_refunded' | 'waffo_error';
}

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

/** Compute the refund quote for a workspace's current (Waffo) subscription. */
export async function quoteRefund(db: D1Database, workspaceId: string, nowOverride?: number): Promise<RefundQuote | RefundIneligible> {
  const sub = await db
    .prepare(`SELECT waffo_subscription_id, status, current_period_start, current_period_end FROM subscription WHERE parent_workspace_id = ?1 AND status IN ('active','cancel_at_period_end')`)
    .bind(workspaceId)
    .first<{ waffo_subscription_id: string | null; status: string; current_period_start: string | null; current_period_end: string | null }>();
  if (!sub?.waffo_subscription_id) return { eligible: false, reason: 'no_subscription' };

  const used = await db
    .prepare(`SELECT 1 AS x FROM refund WHERE workspace_id = ?1 AND status IN ('pending','completed')`)
    .bind(workspaceId)
    .first<{ x: number }>();
  if (used) return { eligible: false, reason: 'already_refunded' };

  const txr = await waffoListSubscriptionTransactions(sub.waffo_subscription_id);
  if (!txr.ok || !txr.data?.transactions?.length) return { eligible: false, reason: 'waffo_error' };
  // transactions are newest-first: last element = FIRST charge
  const txs = txr.data.transactions.filter((t) => (t.status ?? '').toUpperCase() === 'COMPLETED');
  if (!txs.length) return { eligible: false, reason: 'waffo_error' };
  const first = txs[txs.length - 1];
  if (txs.length > 1) return { eligible: false, reason: 'not_first_charge' };

  const daysUsed = wholeDaysUsed(first.created_at, nowOverride ?? Date.now());
  if (daysUsed - 1 >= REFUND_WINDOW_DAYS) return { eligible: false, reason: 'window_expired' }; // window counts elapsed days; daysUsed is elapsed+1

  // period: current billing period from D1 (charged period), fall back to plan default
  const periodDays = periodDaysOf(
    sub.current_period_start ?? first.created_at,
    sub.current_period_end ?? new Date(Date.parse(first.created_at) + 30 * DAY_MS).toISOString(),
  );
  const paid = Number(first.amount?.value);
  if (!isFinite(paid) || paid <= 0) return { eligible: false, reason: 'waffo_error' };
  const fee = Number(first.fee?.value ?? 0) || 0; // real fee when Waffo reports one, else 0
  const dailyRate = paid / periodDays;
  const refundAmount = Math.max(0, paid - fee - daysUsed * dailyRate);
  return { eligible: true, saleId: first.id, paid, fee, daysUsed, periodDays, dailyRate, refundAmount };
}

/** Execute the refund: charge refunded to the original payment method,
 *  subscription cancelled, immediate downgrade, ledger recorded. */
export async function executeRefund(
  db: D1Database,
  workspaceId: string,
  nowOverride?: number,
): Promise<{ ok: true; refundAmount: number; saleId: string } | { ok: false; error: RefundIneligible['reason'] | 'db_error' }> {
  const q = await quoteRefund(db, workspaceId, nowOverride);
  if (!q.eligible) return { ok: false, error: q.reason };

  const subId = (await db
    .prepare(`SELECT waffo_subscription_id FROM subscription WHERE parent_workspace_id = ?1 AND status IN ('active','cancel_at_period_end')`)
    .bind(workspaceId)
    .first<{ waffo_subscription_id: string | null }>())?.waffo_subscription_id;
  if (!subId) return { ok: false, error: 'no_subscription' };

  const refundAmount = Math.max(0, q.paid - q.fee - q.daysUsed * q.dailyRate);

  // insert pending row; UNIQUE(workspace_id) rejects double-submit (once per lifetime).
  // A previously FAILED attempt doesn't count — clear it so the user can retry.
  await db.prepare(`DELETE FROM refund WHERE workspace_id = ?1 AND status = 'failed'`).bind(workspaceId).run().catch(() => {});
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  try {
    // paypal_subscription_id / sale_id are the retained provider-id columns
    // (same pattern as subscription_history in migration 0013): Waffo rows
    // store the Waffo subscription id / charge id there so the
    // once-per-lifetime UNIQUE(workspace_id) guard works unchanged.
    await db
      .prepare(`INSERT INTO refund (id, workspace_id, paypal_subscription_id, sale_id, paid_amount, fee_amount, days_used, daily_rate, period_days, refund_amount, status, created_at, updated_at)
                VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,'pending',?11,?11)`)
      .bind(id, workspaceId, subId, q.saleId, money(q.paid), money(q.fee), q.daysUsed, money(q.dailyRate), q.periodDays, money(refundAmount), now)
      .run();
  } catch {
    return { ok: false, error: 'already_refunded' };
  }

  // refund the charge — Waffo returns it to the ORIGINAL payment method,
  // settled within 5 business days (REFUND_POLICY)
  const rr = await waffoRefundCharge(q.saleId, money(refundAmount));
  if (!rr.ok) {
    await db.prepare(`UPDATE refund SET status='failed', updated_at=?2 WHERE id=?1`).bind(id, new Date().toISOString()).run().catch(() => {});
    return { ok: false, error: 'waffo_error' };
  }

  // explicit cancel (refund does NOT stop future charges) — best-effort: if the
  // sub is already cancelled a 4xx is fine
  await waffoCancelSubscription(subId, 'Refund issued — subscription terminated (7-day policy)').catch(() => {});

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
  await recordSubHistory(db, workspaceId, {
    waffoSubscriptionId: subId,
    tier: 'free',
    plan: null,
    status: 'expired',
    note: `Refund ${money(refundAmount)} to original payment method — arrives within 5 business days (7-day request window)`,
  });
  return { ok: true, refundAmount, saleId: q.saleId };
}
