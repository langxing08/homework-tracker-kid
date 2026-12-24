/**
 * Subscription service (design/12): entitlement derivation, upgrade math,
 * webhook state machine. All writes idempotent by provider event id.
 * Migration 0013 adds nullable Waffo order/subscription id columns alongside
 * the retained PayPal ones; Waffo webhook replay dedup uses the unique
 * webhook_event.waffo_event_id index.
 *
 * Payment switch (PayPal → Waffo): entitlements are now written EXCLUSIVELY by
 * processWaffoEvent — the entry the Waffo webhook route
 * (src/app/api/waffo/webhook/route.ts) calls after RSA signature verification,
 * for subscription success / renewal / cancel / refund events. It writes
 * provider 'waffo' rows carrying waffo_order_id / waffo_subscription_id so
 * effectiveTier keeps reading the same subscription table.
 *
 * The PayPal webhook state machine and the PayPal API reconciler that used to
 * live in this file are retired: /api/paypal/webhook answers 410 Gone without
 * processing anything, the reconciliation cron heals local drift from D1 only,
 * and no code path in this module references src/lib/server/paypal.ts any
 * more. The legacy processWebhook / reconcileFromPayPal exports remain as
 * deprecated, PayPal-free stubs so existing importers still compile. Legacy
 * provider='paypal' rows keep their stored ids for audit via the retained
 * paypal_subscription_id column.
 */

import { tierOfProductId, type WaffoTierId, type WaffoWebhookEvent } from './waffo';

export type Tier = 'free' | 'basic' | 'plus';

interface SubRow {
  id: string;
  parent_workspace_id: string;
  provider: string;
  plan: string | null;
  status: string;
  tier: string;
  paypal_subscription_id: string | null;
  waffo_order_id: string | null;
  waffo_subscription_id: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  pending_upgrade_tier: string | null;
  pending_upgrade_expires: string | null;
  pending_annual_subscription_id: string | null;
}

const TIER_RANK: Record<string, number> = { free: 0, basic: 1, plus: 2 };

/**
 * Grace window before a lapsed paid period is expired locally (the
 * switch-reconcile cron and reconcileFromPayPal): Waffo renewal deliveries get
 * this long to arrive before "no confirmed money" wins. A late
 * subscription.renewed / invoice.paid event re-activates the row normally.
 */
export const LAPSED_PERIOD_GRACE_MS = 48 * 3600_000;

/** Effective workspace tier = max(active/cancel_at_period_end subs, trial, optimistic pending upgrade). */
export async function effectiveTier(db: D1Database, workspaceId: string, trialEndsAt: string): Promise<Tier> {
  let tier: Tier = Date.parse(trialEndsAt) > Date.now() ? 'basic' : 'free';
  const { results } = await db
    .prepare(`SELECT status, tier, pending_upgrade_tier, pending_upgrade_expires FROM subscription WHERE parent_workspace_id = ?1`)
    .bind(workspaceId)
    .all<{ status: string; tier: string; pending_upgrade_tier: string | null; pending_upgrade_expires: string | null }>();
  for (const row of results ?? []) {
    let rowTier: string | null = null;
    if (row.status === 'active' || row.status === 'cancel_at_period_end' || row.status === 'trialing') rowTier = row.tier;
    // optimistic upgrade window (design/12 D4): pending_upgrade within 24h
    if (row.pending_upgrade_tier && row.pending_upgrade_expires && Date.parse(row.pending_upgrade_expires) > Date.now()) {
      rowTier = rowTier && TIER_RANK[rowTier] > TIER_RANK[row.pending_upgrade_tier] ? rowTier : row.pending_upgrade_tier;
    }
    if (rowTier && TIER_RANK[rowTier] > TIER_RANK[tier]) tier = rowTier as Tier;
  }
  return tier;
}

export async function getSubscriptionRow(db: D1Database, workspaceId: string): Promise<SubRow | null> {
  return db
    .prepare(`SELECT * FROM subscription WHERE parent_workspace_id = ?1 AND status IN ('active','cancel_at_period_end','trialing') ORDER BY created_at DESC LIMIT 1`)
    .bind(workspaceId)
    .first<SubRow>();
}

/** Append a row to subscription_history (never throws — audit trail best effort). */
export async function recordSubHistory(
  db: D1Database,
  workspaceId: string,
  entry: { paypalSubscriptionId?: string | null; waffoSubscriptionId?: string | null; tier: string; plan?: string | null; status: string; periodStart?: string | null; periodEnd?: string | null; note: string },
): Promise<void> {
  // subscription_history keeps a single subscription-id column (named
  // paypal_subscription_id; retained by migration 0013) — Waffo entries record
  // the Waffo subscription id there so the audit trail stays provider-agnostic.
  const subscriptionId = entry.waffoSubscriptionId ?? entry.paypalSubscriptionId ?? null;
  await db
    .prepare(`INSERT INTO subscription_history (parent_workspace_id, paypal_subscription_id, tier, plan, status, period_start, period_end, note, created_at)
              VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`)
    .bind(workspaceId, subscriptionId, entry.tier, entry.plan ?? null, entry.status,
          entry.periodStart ?? null, entry.periodEnd ?? null, entry.note, new Date().toISOString())
    .run()
    .catch(() => {});
}

export interface SubscriptionHistoryEntry {
  id: number;
  tier: string;
  plan: string | null;
  status: string;
  periodStart: string | null;
  periodEnd: string | null;
  note: string | null;
  createdAt: string;
}

export async function getSubscriptionHistory(db: D1Database, workspaceId: string): Promise<SubscriptionHistoryEntry[]> {
  const { results } = await db
    .prepare(`SELECT id, tier, plan, status, period_start AS periodStart, period_end AS periodEnd, note, created_at AS createdAt
              FROM subscription_history WHERE parent_workspace_id = ?1 ORDER BY created_at DESC, id DESC LIMIT 50`)
    .bind(workspaceId)
    .all<SubscriptionHistoryEntry>();
  return results ?? [];
}

/**
 * Annual upgrade top-up (design/12 D1, owner decision 2026-09-23):
 * remaining WHOLE months (floor) × $10. Fractional month is free — the user
 * should feel they're getting a deal.
 */
export function annualTopUp(periodEnd: string, now = new Date()): { months: number; amountUsd: string } {
  const end = Date.parse(periodEnd);
  const msLeft = end - now.getTime();
  if (msLeft <= 0) return { months: 0, amountUsd: '0.00' };
  const daysLeft = msLeft / 86_400_000;
  const months = Math.floor(daysLeft / 30.436875); // average month length; floor
  const amount = months * 10;
  return { months, amountUsd: amount.toFixed(2) };
}

/**
 * @deprecated PayPal webhook payload shape — kept only so legacy importers and
 * audit tooling still compile. No runtime path delivers PayPal events any
 * more: /api/paypal/webhook answers 410 Gone.
 */
export interface WebhookEvent {
  id: string;
  event_type: string;
  resource?: {
    id?: string;
    custom_id?: string;
    plan_id?: string;
    status?: string;
    start_time?: string;
    billing_info?: { next_billing_time?: string; last_payment?: { time?: string } };
    purchase_units?: { custom_id?: string }[];
  };
}

async function seenEvent(db: D1Database, eventId: string): Promise<boolean> {
  const res = await db
    .prepare(`INSERT INTO webhook_event (id, received_at) VALUES (?1, ?2)`)
    .bind(eventId, new Date().toISOString())
    .run()
    .catch(() => null);
  return res === null; // insert failed => already exists
}

/**
 * @deprecated PayPal webhook processing is retired (payment switch → Waffo).
 * The old PayPal event state machine that lived here is gone together with the
 * src/lib/server/paypal.ts dependency; entitlements are written exclusively by
 * processWaffoEvent from RSA-verified Waffo webhook events. The stub remains
 * only so legacy importers compile: it deduplicates the delivery (a replay can
 * never be reprocessed) and reports retirement without touching entitlements.
 */
export async function processWebhook(db: D1Database, event: WebhookEvent): Promise<string> {
  if (!event?.id) return 'ignored';
  if (await seenEvent(db, event.id)) return 'duplicate';
  return 'paypal_retired';
}

/**
 * @deprecated PayPal API reconciliation is retired (payment switch → Waffo);
 * the exported name is kept only so existing callers keep compiling. There are
 * no PayPal calls any more. Waffo era: D1 rows written by processWaffoEvent
 * ARE the ground truth, so this now heals only local drift — a Waffo row whose
 * paid period lapsed beyond LAPSED_PERIOD_GRACE_MS with no renewal delivery is
 * expired (money-first); a late subscription.renewed / invoice.paid event
 * re-activates it through the normal webhook path. Legacy provider='paypal'
 * rows are read-only here. Returns the tier the row still grants, or null when
 * nothing is active (or the row was expired here).
 */
export async function reconcileFromPayPal(db: D1Database, workspaceId: string): Promise<Tier | null> {
  const row = await getSubscriptionRow(db, workspaceId);
  if (!row) return null;
  if (
    row.provider === 'waffo' &&
    row.current_period_end &&
    Date.parse(row.current_period_end) + LAPSED_PERIOD_GRACE_MS < Date.now()
  ) {
    await db
      .prepare(`UPDATE subscription SET status='expired', pending_annual_subscription_id=NULL, pending_upgrade_tier=NULL, pending_upgrade_expires=NULL, updated_at=?2 WHERE parent_workspace_id=?1`)
      .bind(workspaceId, new Date().toISOString())
      .run();
    await recordSubHistory(db, workspaceId, {
      waffoSubscriptionId: row.waffo_subscription_id,
      tier: row.tier,
      plan: row.plan,
      status: 'expired',
      periodEnd: row.current_period_end,
      note: 'Subscription expired — renewal not received (local reconciliation)',
    });
    return null;
  }
  return row.tier as Tier;
}

/** Resolve the workspace owning a Waffo subscription (migration 0013 column; Waffo webhook handler). */
export async function workspaceByWaffoSubscription(db: D1Database, waffoSubscriptionId: string): Promise<string | null> {
  const row = await db
    .prepare(`SELECT parent_workspace_id FROM subscription WHERE waffo_subscription_id = ?1`)
    .bind(waffoSubscriptionId)
    .first<{ parent_workspace_id: string }>();
  return row?.parent_workspace_id ?? null;
}

/**
 * Waffo webhook replay dedup (migration 0013): webhook_event.waffo_event_id is
 * UNIQUE, so redelivery of the same event fails the INSERT below and is
 * reported as already-seen. Returns true when the event was seen before.
 */
export async function seenWaffoEvent(db: D1Database, waffoEventId: string): Promise<boolean> {
  const res = await db
    .prepare(`INSERT INTO webhook_event (id, received_at, waffo_event_id) VALUES (?1, ?2, ?3)`)
    .bind(crypto.randomUUID(), new Date().toISOString(), waffoEventId)
    .run()
    .catch(() => null);
  return res === null; // insert failed => unique index rejected a replay
}

/*
 * ─── Waffo: event-driven entitlement writes (payment switch PayPal → Waffo) ──
 *
 * processWaffoEvent is the entry the Waffo webhook route
 * (src/app/api/waffo/webhook/route.ts) calls AFTER `verifyWebhook` RSA
 * signature verification. Per delivery:
 *   1. seenWaffoEvent — webhook_event.waffo_event_id is UNIQUE (migration
 *      0013), so a redelivered event reports 'duplicate' and writes nothing:
 *      one Waffo event can never grant entitlement twice.
 *   2. resolve the workspace — metadata.workspace_id echoed from the hosted
 *      checkout session (src/lib/server/waffo.ts), then the stored
 *      waffo_subscription_id / waffo_order_id columns.
 *   3. apply the event class (success / renewal / cancel / refund) to the
 *      subscription row: provider 'waffo', waffo_order_id +
 *      waffo_subscription_id written next to the retained
 *      paypal_subscription_id column. effectiveTier keeps reading this same
 *      table, so entitlement flips are purely Waffo-webhook-event-driven.
 */

const WAFFO_KNOWN_TIERS: readonly WaffoTierId[] = ['basic', 'basic-annual', 'plus', 'plus-annual'];

/** First successful charge (checkout → subscription) — entitlement ON. */
const WAFFO_ACTIVATION_EVENTS = new Set(['checkout.completed', 'subscription.created', 'subscription.activated', 'subscription.started']);
/** Subsequent successful charges — period rolls forward, entitlement stays ON. */
const WAFFO_RENEWAL_EVENTS = new Set(['subscription.renewed', 'invoice.paid']);
/** Auto-renew turned off — entitlement kept until the paid period ends. */
const WAFFO_CANCEL_EVENTS = new Set(['subscription.cancelled', 'subscription.canceled']);
/** Money returned — entitlement OFF immediately. */
const WAFFO_REFUND_EVENTS = new Set(['refund.completed', 'refund.succeeded']);

interface WaffoEventData {
  workspaceId: string | null;
  tierId: WaffoTierId | null;
  orderId: string | null;
  subscriptionId: string | null;
  periodStart: string | null;
  periodEnd: string | null;
}

function waffoString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null;
}

function waffoObject(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function knownWaffoTier(value: string | null): WaffoTierId | null {
  return value && (WAFFO_KNOWN_TIERS as readonly string[]).includes(value) ? (value as WaffoTierId) : null;
}

/** Pull the fields entitlement writes need out of a Waffo event payload. */
function readWaffoEventData(data: Record<string, unknown>): WaffoEventData {
  const meta = waffoObject(data.metadata);
  const product = waffoObject(data.product);
  const subscription = waffoObject(data.subscription);
  const order = waffoObject(data.order);
  // SKU resolution: metadata.shipsite_tier_id (provisioned by
  // scripts/waffo-setup.mjs and echoed by Waffo) or the bound product id via
  // the WAFFO_PRODUCT_* env map (src/lib/server/waffo.ts).
  const tierId =
    knownWaffoTier(waffoString(meta.shipsite_tier_id)) ??
    knownWaffoTier(waffoString(data.tier_id)) ??
    tierOfProductId(waffoString(data.product_id) ?? waffoString(product.id) ?? '');
  return {
    workspaceId: waffoString(meta.workspace_id) ?? waffoString(data.workspace_id),
    tierId,
    orderId: waffoString(data.order_id) ?? waffoString(order.id),
    subscriptionId: waffoString(data.subscription_id) ?? waffoString(subscription.id),
    periodStart: waffoString(data.current_period_start) ?? waffoString(data.period_start),
    periodEnd: waffoString(data.current_period_end) ?? waffoString(data.period_end),
  };
}

/** Period-end fallback when the event carries no period: one billing interval. */
function waffoPeriodEnd(tierId: WaffoTierId | null, startIso: string): string {
  const start = new Date(startIso);
  if (Number.isNaN(start.getTime())) return startIso;
  const end = new Date(start);
  if (tierId?.endsWith('-annual')) end.setUTCFullYear(end.getUTCFullYear() + 1);
  else end.setUTCMonth(end.getUTCMonth() + 1);
  return end.toISOString();
}

async function resolveWaffoWorkspace(db: D1Database, d: WaffoEventData): Promise<string | null> {
  if (d.workspaceId) return d.workspaceId;
  if (d.subscriptionId) {
    const ws = await workspaceByWaffoSubscription(db, d.subscriptionId);
    if (ws) return ws;
  }
  if (d.orderId) {
    const row = await db
      .prepare(`SELECT parent_workspace_id FROM subscription WHERE waffo_order_id = ?1`)
      .bind(d.orderId)
      .first<{ parent_workspace_id: string }>();
    if (row) return row.parent_workspace_id;
  }
  return null;
}

/** Process a signature-verified Waffo event. Returns a short outcome string for logging. */
export async function processWaffoEvent(db: D1Database, event: WaffoWebhookEvent): Promise<string> {
  if (!event?.id || !event.type) return 'ignored';
  // Idempotency: webhook_event.waffo_event_id is UNIQUE (migration 0013) — a
  // replay is rejected by the INSERT inside seenWaffoEvent, reported as a
  // duplicate, and no entitlement write happens.
  if (await seenWaffoEvent(db, event.id)) return 'duplicate';

  const d = readWaffoEventData(event.data);
  if (WAFFO_REFUND_EVENTS.has(event.type)) return applyWaffoRefund(db, d);
  if (WAFFO_CANCEL_EVENTS.has(event.type)) return applyWaffoCancel(db, d);
  if (WAFFO_RENEWAL_EVENTS.has(event.type)) return applyWaffoRenewal(db, d);
  if (WAFFO_ACTIVATION_EVENTS.has(event.type)) return applyWaffoActivation(db, d);
  return 'unhandled';
}

/** Subscription success: activate/replace the workspace's row (entitlement ON). */
async function applyWaffoActivation(db: D1Database, d: WaffoEventData): Promise<string> {
  const ws = await resolveWaffoWorkspace(db, d);
  if (!ws) return 'no_workspace';
  const now = new Date().toISOString();
  const existing = await db
    .prepare(`SELECT tier, plan FROM subscription WHERE parent_workspace_id = ?1`)
    .bind(ws)
    .first<{ tier: string; plan: string | null }>();
  const tier = d.tierId ? (d.tierId.startsWith('plus') ? 'plus' : 'basic') : existing?.tier ?? 'basic';
  const plan = d.tierId ? (d.tierId.endsWith('-annual') ? 'annual' : 'monthly') : existing?.plan === 'annual' ? 'annual' : 'monthly';
  const periodStart = d.periodStart ?? now;
  const periodEnd = d.periodEnd ?? waffoPeriodEnd(d.tierId, periodStart);
  await db
    .prepare(
      `INSERT INTO subscription (id, parent_workspace_id, provider, plan, status, tier,
         waffo_order_id, waffo_subscription_id, current_period_start, current_period_end,
         trial_started_at, trial_ends_at, created_at, updated_at)
       VALUES (?1, ?2, 'waffo', ?3, 'active', ?4, ?5, ?6, ?7, ?8, ?7, ?8, ?9, ?9)
       ON CONFLICT(parent_workspace_id) DO UPDATE SET
         provider='waffo', plan=?3, status='active', tier=?4,
         waffo_order_id=COALESCE(?5, waffo_order_id),
         waffo_subscription_id=COALESCE(?6, waffo_subscription_id),
         current_period_start=COALESCE(?7, current_period_start),
         current_period_end=COALESCE(?8, current_period_end),
         pending_annual_subscription_id=NULL, updated_at=?9`,
    )
    .bind(crypto.randomUUID(), ws, plan, tier, d.orderId, d.subscriptionId, periodStart, periodEnd, now)
    .run();
  await recordSubHistory(db, ws, {
    waffoSubscriptionId: d.subscriptionId ?? d.orderId,
    tier,
    plan,
    status: 'active',
    periodStart,
    periodEnd,
    note: 'Subscribed (Waffo)',
  });
  return `activated tier=${tier} ws=${ws.slice(0, 8)}`;
}

/** Renewal: money moved — period rolls forward, tier/plan follow the paid SKU. */
async function applyWaffoRenewal(db: D1Database, d: WaffoEventData): Promise<string> {
  const ws = await resolveWaffoWorkspace(db, d);
  if (!ws) return 'no_workspace';
  const now = new Date().toISOString();
  const row = await db
    .prepare(`SELECT tier, plan, waffo_subscription_id FROM subscription WHERE parent_workspace_id = ?1`)
    .bind(ws)
    .first<{ tier: string; plan: string | null; waffo_subscription_id: string | null }>();
  if (!row) return 'no_subscription';
  // Money-first (design/14): trust the SKU the charge actually landed on.
  const tier = d.tierId ? (d.tierId.startsWith('plus') ? 'plus' : 'basic') : row.tier;
  const plan = d.tierId ? (d.tierId.endsWith('-annual') ? 'annual' : 'monthly') : row.plan ?? 'monthly';
  const periodStart = d.periodStart ?? now;
  const periodEnd = d.periodEnd ?? waffoPeriodEnd(d.tierId, periodStart);
  await db
    .prepare(
      `UPDATE subscription SET status='active', tier=?2, plan=?3,
         waffo_subscription_id=COALESCE(?4, waffo_subscription_id),
         waffo_order_id=COALESCE(?5, waffo_order_id),
         current_period_start=?6, current_period_end=?7, updated_at=?8
       WHERE parent_workspace_id=?1`,
    )
    .bind(ws, tier, plan, d.subscriptionId, d.orderId, periodStart, periodEnd, now)
    .run();
  await recordSubHistory(db, ws, {
    waffoSubscriptionId: d.subscriptionId ?? row.waffo_subscription_id,
    tier,
    plan,
    status: 'active',
    periodStart,
    periodEnd,
    note: 'Subscription renewed',
  });
  return 'renewed';
}

/** Cancellation: entitlements kept until the paid period ends. */
async function applyWaffoCancel(db: D1Database, d: WaffoEventData): Promise<string> {
  const ws = await resolveWaffoWorkspace(db, d);
  if (!ws) return 'no_workspace';
  // A refund already downgraded this workspace — a later cancelled event (Waffo
  // closing the refunded subscription) must NOT restore entitlements (design/08 §4.5).
  const refundRow = await db
    .prepare(`SELECT status FROM refund WHERE workspace_id = ?1 AND status IN ('pending','completed')`)
    .bind(ws)
    .first<{ status: string }>();
  if (refundRow) return 'cancelled_after_refund_ignored';
  const row = await db
    .prepare(`SELECT waffo_subscription_id, waffo_order_id, status, tier, plan, current_period_end FROM subscription WHERE parent_workspace_id = ?1`)
    .bind(ws)
    .first<{ waffo_subscription_id: string | null; waffo_order_id: string | null; status: string; tier: string; plan: string | null; current_period_end: string | null }>();
  if (!row) return 'no_subscription';
  // Stale-subscription guard (switch = cancel + new purchase): a cancel for a
  // superseded subscription arriving after the new one activated must not park
  // the new entitlements at cancel_at_period_end.
  const eventHandle = d.subscriptionId ?? d.orderId;
  const rowHandle = row.waffo_subscription_id ?? row.waffo_order_id ?? null;
  if (eventHandle && rowHandle && rowHandle !== eventHandle && row.status === 'active') return 'cancelled_stale_ignored';
  // An expired row (refund residue / lapsed period) must not be resurrected as
  // cancel_at_period_end — that would grant entitlement with no money behind it.
  if (row.status === 'expired') return 'cancelled_expired_ignored';
  await db
    .prepare(`UPDATE subscription SET status='cancel_at_period_end', pending_upgrade_tier=NULL, pending_upgrade_expires=NULL, updated_at=?2 WHERE parent_workspace_id=?1`)
    .bind(ws, new Date().toISOString())
    .run();
  await recordSubHistory(db, ws, {
    waffoSubscriptionId: d.subscriptionId ?? row.waffo_subscription_id,
    tier: row.tier,
    plan: row.plan,
    status: 'cancel_at_period_end',
    periodEnd: row.current_period_end,
    note: 'Automatic payments turned off',
  });
  return 'cancelled';
}

/** Refund: entitlement OFF immediately; the id columns stay for audit. */
async function applyWaffoRefund(db: D1Database, d: WaffoEventData): Promise<string> {
  const ws = await resolveWaffoWorkspace(db, d);
  if (!ws) return 'no_workspace';
  const now = new Date().toISOString();
  const sub = await db
    .prepare(`SELECT waffo_subscription_id FROM subscription WHERE parent_workspace_id = ?1`)
    .bind(ws)
    .first<{ waffo_subscription_id: string | null }>();
  await db
    .prepare(`UPDATE subscription SET status='expired', pending_annual_subscription_id=NULL, pending_upgrade_tier=NULL, pending_upgrade_expires=NULL, updated_at=?2 WHERE parent_workspace_id=?1`)
    // tier CHECK constraint forbids 'free' — tier is derived, not stored
    .bind(ws, now)
    .run();
  await recordSubHistory(db, ws, {
    waffoSubscriptionId: d.subscriptionId ?? sub?.waffo_subscription_id ?? null,
    tier: 'free',
    plan: null,
    status: 'expired',
    note: 'Refund completed — account downgraded',
  });
  return 'refund_finalized';
}
