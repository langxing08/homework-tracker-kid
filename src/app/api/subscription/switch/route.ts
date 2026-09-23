import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow } from '@/lib/server/subscription';
import { createSubscription, paypalConfigured, type PlanKey } from '@/lib/server/paypal';

/**
 * POST /api/subscription/switch — billing-cycle switch (monthly -> annual, design/14).
 * One button for the user; the server does the choreography:
 *   1. create the target annual sub with start_time = current period end
 *      (sandbox-verified: approval charges $0, first charge on start_time)
 *   2. user approves in PayPal
 *   3. ACTIVATED webhook -> we cancel the old monthly, record pending switch
 *   4. first charge (RENEWED) -> plan/tier flip (money-first)
 * Tier up/down within the switch follows the target plan (same tier or upgrade).
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!paypalConfigured()) return NextResponse.json({ error: 'paypal_not_configured' }, { status: 503 });

  const body = (await req.json().catch(() => ({}))) as { plan?: string };
  const plan = body?.plan === 'plus' ? 'plus' : body?.plan === 'basic' ? 'basic' : null;
  if (!plan) {
    return NextResponse.json({ error: 'invalid_input', hint: "plan must be 'basic' or 'plus'" }, { status: 400 });
  }

  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (!row?.paypal_subscription_id) {
    return NextResponse.json({ error: 'no_subscription', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }
  if (row.plan !== 'monthly') {
    return NextResponse.json({ error: 'already_annual', hint: 'already on annual billing' }, { status: 409 });
  }
  if (row.status === 'cancel_at_period_end') {
    return NextResponse.json({ error: 'subscription_cancelling', hint: 'subscription ends at period end; re-subscribe after it expires' }, { status: 409 });
  }
  if (row.pending_annual_subscription_id) {
    return NextResponse.json({ error: 'switch_pending', hint: 'an annual switch is already in progress' }, { status: 409 });
  }
  const periodEnd = row.current_period_end;
  if (!periodEnd || Date.parse(periodEnd) <= Date.now() + 86_400_000) {
    // less than a day left: nothing to defer — plain checkout handles it
    return NextResponse.json({ error: 'period_too_short', hint: 'use /api/subscription/checkout instead' }, { status: 409 });
  }

  const r = await createSubscription(`${plan}-annual` as PlanKey, ctx.workspaceId, periodEnd);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 502 });
  if (!r.approveUrl) return NextResponse.json({ error: 'paypal_error' }, { status: 502 });

  // record the intent; ACTIVATED will pick it up, verify and cancel the old monthly
  await db
    .prepare(`UPDATE subscription SET pending_annual_subscription_id=?2, updated_at=?3 WHERE parent_workspace_id=?1`)
    .bind(ctx.workspaceId, r.subscriptionId, new Date().toISOString())
    .run();

  return NextResponse.json({
    approveUrl: r.approveUrl,
    startsOn: periodEnd,
    chargedToday: '0.00',
  });
}
