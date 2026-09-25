import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow } from '@/lib/server/subscription';
import { createSubscription, paypalConfigured } from '@/lib/server/paypal';

/**
 * POST /api/subscription/resubscribe — restore auto-renew for a cancelled
 * (cancel_at_period_end) subscription before it expires.
 *
 * Re-creates the SAME plan/tier with start_time = current_period_end, so:
 *   - approval page shows $0.00 (no charge today — remaining days are paid for)
 *   - first charge lands on the period end date, seamlessly continuing coverage
 * The new subscription id is stored in pending_annual_subscription_id (the
 * "pending future subscription" pointer); ACTIVATED keeps entitlements as-is
 * (already capd), and RENEWED (first charge) flips the row to the new sub.
 *
 * If the subscription already expired, this endpoint 409s — the normal
 * checkout flow (charge today, full amount) is the correct path there.
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!paypalConfigured()) return NextResponse.json({ error: 'paypal_not_configured' }, { status: 503 });

  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (!row?.paypal_subscription_id) {
    return NextResponse.json({ error: 'no_subscription', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }
  if (row.status === 'active') {
    return NextResponse.json({ error: 'already_active', hint: 'subscription is live, nothing to resubscribe' }, { status: 409 });
  }
  if (row.status !== 'cancel_at_period_end') {
    return NextResponse.json({ error: 'expired', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }
  if (row.pending_annual_subscription_id) {
    return NextResponse.json({ error: 'switch_pending', hint: 'a future subscription is already pending' }, { status: 409 });
  }
  const periodEnd = row.current_period_end;
  if (!periodEnd || Date.parse(periodEnd) <= Date.now() + 3_600_000) {
    // under an hour left: deferred start is pointless, plain checkout is fine
    return NextResponse.json({ error: 'period_too_short', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }

  // same plan, same tier (owner decision: resubscribe restores exactly what was cancelled)
  const planKey = row.plan === 'annual'
    ? (`${row.tier}-annual` as 'basic-annual' | 'plus-annual')
    : (`${row.tier}-monthly` as 'basic-monthly' | 'plus-monthly');

  const r = await createSubscription(planKey, ctx.workspaceId, periodEnd);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 502 });
  if (!r.approveUrl) return NextResponse.json({ error: 'paypal_error' }, { status: 502 });

  // record intent; ACTIVATED will pick it up, RENEWED (first charge) flips the row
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
