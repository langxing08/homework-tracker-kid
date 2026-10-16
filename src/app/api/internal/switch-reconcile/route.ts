import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { cancelSubscription, getSubscription, paypalConfigured, currentPaypalEnv } from '@/lib/server/paypal';

/**
 * GET /api/internal/switch-reconcile — daily guard for the cycle-switch flow (design/14).
 * Failure mode: annual approved (old monthly cancelled) but the annual charge on the
 * start date didn't complete (funding failure, PayPal suspension). Detect + heal:
 *   - pending_annual_subscription_id older than its start_time + 24h
 *   - query PayPal for the annual's live status:
 *       ACTIVE   -> heal local row (RENEWED webhook was missed): flip to annual
 *       otherwise -> clear the pending pointer (workspace reverts to monthly /
 *                   read-only path; support email is surfaced by the UI)
 * Also re-attempts cancelling the old monthly if it is still live (double-charge guard).
 * Auth: Bearer CRON_SECRET. 404 without it (existence hidden).
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization') ?? '';
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  if (!paypalConfigured()) return NextResponse.json({ skipped: true, reason: 'paypal_not_configured' });
  // ops observability: which PayPal env this deployment/host resolves to
  const paypal_env = await currentPaypalEnv();

  const { results } = await db
    .prepare(
      `SELECT parent_workspace_id AS ws, paypal_subscription_id AS active_id,
              pending_annual_subscription_id AS pending_id, current_period_end AS period_end
       FROM subscription
       WHERE pending_annual_subscription_id IS NOT NULL`,
    )
    .all<{ ws: string; active_id: string | null; pending_id: string; period_end: string | null }>();

  const acted: string[] = [];
  for (const row of results ?? []) {
    const deadline = row.period_end ? Date.parse(row.period_end) + 24 * 3600_000 : 0;
    if (deadline && Date.now() < deadline) continue; // not due yet
    if (!row.pending_id) continue;

    const live = await getSubscription(row.pending_id).catch(() => null);
    if (live?.ok && live.data?.status === 'ACTIVE') {
      // annual live but local row never flipped — webhook was missed; heal from ground truth
      const { planKeyOfId } = await import('@/lib/server/paypal');
      const planKey = planKeyOfId(live.data.plan_id);
      const tier = planKey?.startsWith('plus') ? 'plus' : 'basic';
      await db
        .prepare(`UPDATE subscription SET paypal_subscription_id=?2, plan='annual', tier=?3, status='active', pending_annual_subscription_id=NULL, current_period_end=COALESCE(?4, current_period_end), updated_at=?5 WHERE parent_workspace_id=?1`)
        .bind(row.ws, row.pending_id, tier, live.data.billing_info?.next_billing_time ?? null, new Date().toISOString())
        .run();
      acted.push(`healed:${row.pending_id}`);
    } else {
      // annual not live past its start date — switch failed; clear the pointer so the
      // user lands on the normal expired/read-only path and can re-subscribe.
      await db
        .prepare(`UPDATE subscription SET pending_annual_subscription_id=NULL, updated_at=?2 WHERE parent_workspace_id=?1`)
        .bind(row.ws, new Date().toISOString())
        .run();
      acted.push(`cleared:${row.pending_id}`);
    }

    // double-charge guard: if the OLD subscription is still live at PayPal, cancel it
    if (row.active_id && row.active_id !== row.pending_id) {
      const old = await getSubscription(row.active_id).catch(() => null);
      if (old?.ok && old.data?.status === 'ACTIVE') {
        const c = await cancelSubscription(row.active_id, 'Cycle-switch reconciliation: duplicate active subscription').catch(() => ({ ok: false }));
        if (c.ok) acted.push(`cancelled_old:${row.active_id}`);
      }
    }
  }

  return NextResponse.json({ checked: results?.length ?? 0, acted, paypal_env });
}
