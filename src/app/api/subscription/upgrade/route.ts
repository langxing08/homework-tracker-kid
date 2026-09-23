import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow, annualTopUp } from '@/lib/server/subscription';
import { reviseSubscription, createTopUpOrder, paypalConfigured } from '@/lib/server/paypal';

/**
 * POST /api/subscription/upgrade — basic → plus (design/12 D1).
 * Monthly: revise only, no charge this cycle, next cycle at Plus price.
 * Annual: revise + one-time top-up order (remaining whole months × $10, floored).
 * Optimistic tier grant for 24h (D4), confirmed by BILLING.SUBSCRIPTION.UPDATED webhook.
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
  if (row.tier === 'plus') return NextResponse.json({ error: 'already_plus' }, { status: 409 });
  if (row.status === 'cancel_at_period_end') {
    return NextResponse.json({ error: 'subscription_cancelling', hint: 'subscription ends at period end; re-subscribe after it expires' }, { status: 409 });
  }

  const isAnnual = row.plan === 'annual'; // DB stores 'monthly'|'annual' (CHECK constraint)
  const newPlan = isAnnual ? 'plus-annual' : 'plus-monthly';

  const revise = await reviseSubscription(row.paypal_subscription_id, newPlan);
  if (!revise.ok) return NextResponse.json({ error: revise.error }, { status: 502 });

  // top-up order for annual (may be $0 → skip)
  let topUp = { months: 0, amountUsd: '0.00' };
  let topUpUrl: string | null = null;
  if (isAnnual && row.current_period_end) {
    topUp = annualTopUp(row.current_period_end);
    if (topUp.months > 0) {
      const order = await createTopUpOrder(ctx.workspaceId, topUp.amountUsd);
      if (order.ok) topUpUrl = order.approveUrl;
    }
  }

  // optimistic grant (design/12 D4)
  const expires = new Date(Date.now() + 24 * 3600_000).toISOString();
  await db
    .prepare(`UPDATE subscription SET pending_upgrade_tier='plus', pending_upgrade_expires=?2 WHERE parent_workspace_id=?1`)
    .bind(ctx.workspaceId, expires)
    .run();

  return NextResponse.json({
    approveUrl: revise.approveUrl,     // PayPal re-consent (the single "nod")
    topUpUrl,                          // annual top-up payment (null when $0 or monthly)
    topUpMonths: topUp.months,
    topUpAmount: topUp.amountUsd,
    freeDays: isAnnual ? 'Fractional month left is on us' : null,
  });
}
