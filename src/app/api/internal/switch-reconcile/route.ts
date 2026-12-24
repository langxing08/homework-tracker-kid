import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { LAPSED_PERIOD_GRACE_MS, recordSubHistory } from '@/lib/server/subscription';

/**
 * GET /api/internal/switch-reconcile — daily subscription reconciliation guard,
 * Waffo era (design/14, payment switch PayPal → Waffo).
 *
 * PayPal API polling is retired. Ground truth is the Waffo webhook event
 * stream: processWaffoEvent writes waffo_order_id / waffo_subscription_id and
 * the period columns into D1, so this job only heals LOCAL drift that missed
 * deliveries would leave behind. It makes NO outbound provider call at all:
 *
 *   1. Stale switch pointer: pending_annual_subscription_id still set past the
 *      row's period end + 24h means the replacement purchase (switch =
 *      cancel + new purchase via the Waffo hosted checkout) never completed —
 *      clear the pointer so the workspace lands on the normal
 *      cancel_at_period_end / expired path and can re-subscribe.
 *   2. Lapsed Waffo period: a provider='waffo' row still active more than
 *      LAPSED_PERIOD_GRACE_MS past current_period_end with no renewal delivery
 *      is expired (money-first: no confirmed money, no entitlement). A late
 *      subscription.renewed / invoice.paid event re-activates the row through
 *      the normal Waffo webhook path.
 *
 * Legacy provider='paypal' rows are left untouched (no PayPal calls any more).
 * Auth: Bearer CRON_SECRET. 404 without it (existence hidden).
 */

const SWITCH_GRACE_MS = 24 * 3600_000;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization') ?? '';
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });

  const now = new Date().toISOString();
  const acted: string[] = [];

  // 1. Stale cycle-switch pointers: the replacement purchase never completed.
  const { results: pending } = await db
    .prepare(
      `SELECT parent_workspace_id AS ws,
              pending_annual_subscription_id AS pending_id,
              current_period_end AS period_end
       FROM subscription
       WHERE pending_annual_subscription_id IS NOT NULL`,
    )
    .all<{ ws: string; pending_id: string; period_end: string | null }>();

  for (const row of pending ?? []) {
    const deadline = row.period_end ? Date.parse(row.period_end) + SWITCH_GRACE_MS : 0;
    if (Date.now() < deadline) continue; // switch may still land — not due yet
    await db
      .prepare(`UPDATE subscription SET pending_annual_subscription_id=NULL, updated_at=?2 WHERE parent_workspace_id=?1`)
      .bind(row.ws, now)
      .run();
    acted.push(`cleared_switch:${row.pending_id}`);
  }

  // 2. Lapsed Waffo periods: no renewal event within the grace window.
  const cutoff = new Date(Date.now() - LAPSED_PERIOD_GRACE_MS).toISOString();
  const { results: lapsed } = await db
    .prepare(
      `SELECT parent_workspace_id AS ws, waffo_subscription_id AS waffo_sub_id,
              plan, tier, current_period_end AS period_end
       FROM subscription
       WHERE provider = 'waffo'
         AND status IN ('active', 'cancel_at_period_end')
         AND current_period_end IS NOT NULL
         AND current_period_end < ?1`,
    )
    .bind(cutoff)
    .all<{ ws: string; waffo_sub_id: string | null; plan: string | null; tier: string; period_end: string }>();

  for (const row of lapsed ?? []) {
    await db
      .prepare(
        `UPDATE subscription SET status='expired', pending_annual_subscription_id=NULL,
           pending_upgrade_tier=NULL, pending_upgrade_expires=NULL, updated_at=?2
         WHERE parent_workspace_id=?1`,
      )
      .bind(row.ws, now)
      .run();
    await recordSubHistory(db, row.ws, {
      waffoSubscriptionId: row.waffo_sub_id,
      tier: row.tier,
      plan: row.plan,
      status: 'expired',
      periodEnd: row.period_end,
      note: 'Subscription expired — renewal not received (reconciliation)',
    });
    acted.push(`expired_lapsed:${row.ws.slice(0, 8)}`);
  }

  return NextResponse.json({
    checked: (pending?.length ?? 0) + (lapsed?.length ?? 0),
    pendingSwitches: pending?.length ?? 0,
    lapsedChecked: lapsed?.length ?? 0,
    acted,
    reconciledBy: 'waffo_events',
  });
}
