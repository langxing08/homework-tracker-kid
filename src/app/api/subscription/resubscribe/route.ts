import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow, recordSubHistory } from '@/lib/server/subscription';
import { waffoResumeSubscription } from '@/lib/server/refund';
import { waffoConfigured } from '@/lib/server/waffo';

/**
 * POST /api/subscription/resubscribe — restore auto-renew on a Waffo
 * subscription that was cancelled at period end, before it expires.\ *
 * No charge today (remaining days are already paid); the next charge lands on
 * the period end date, seamlessly continuing coverage. Waffo emits
 * subscription.resumed, which is inert to entitlements (the row stays
 * entitled); since a successful resume call verifiably turns auto-renew back
 * on, the row is marked active right away and the renewal charge confirms the
 * period money-first.
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!waffoConfigured()) return NextResponse.json({ error: 'waffo_not_configured' }, { status: 503 });

  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (!row?.waffo_subscription_id) {
    return NextResponse.json({ error: 'no_subscription', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }
  if (row.status === 'active') {
    return NextResponse.json({ error: 'already_active', hint: 'subscription is live, nothing to resubscribe' }, { status: 409 });
  }
  if (row.status !== 'cancel_at_period_end') {
    return NextResponse.json({ error: 'expired', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }
  const periodEnd = row.current_period_end;
  if (!periodEnd || Date.parse(periodEnd) <= Date.now() + 3_600_000) {
    // under an hour left: resuming is pointless, plain checkout is fine
    return NextResponse.json({ error: 'period_too_short', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }

  const r = await waffoResumeSubscription(row.waffo_subscription_id);
  if (!r.ok) return NextResponse.json({ error: 'waffo_error' }, { status: 502 });

  await db
    .prepare(`UPDATE subscription SET status='active', updated_at=?2 WHERE parent_workspace_id=?1`)
    .bind(ctx.workspaceId, new Date().toISOString())
    .run();
  await recordSubHistory(db, ctx.workspaceId, {
    waffoSubscriptionId: row.waffo_subscription_id,
    tier: row.tier,
    plan: row.plan,
    status: 'active',
    periodEnd,
    note: 'Automatic payments back on — next charge ' + periodEnd,
  });

  return NextResponse.json({ ok: true, approveUrl: null, resumesAt: periodEnd, startsOn: periodEnd, chargedToday: '0.00' });
}
