import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow, annualTopUp } from '@/lib/server/subscription';
import { reviseSubscription, createTopUpOrder, paypalConfigured } from '@/lib/server/paypal';

/**
 * POST /api/subscription/upgrade — body { billing: 'monthly' | 'annual' } (design/12 D1).
 * Supported transitions (target tier is always Plus):
 *   basic-monthly -> plus-monthly   : revise only, no charge this cycle
 *   basic-monthly -> plus-annual    : NOT supported via revise (billing cycle change) — 409
 *   basic-annual  -> plus-annual    : revise + one-time top-up (remaining whole months × $10, floored)
 *   basic-annual  -> plus-monthly   : NOT supported via revise — 409
 * Free users must use /api/subscription/checkout.
 * Optimistic tier grant for 24h (D4), confirmed by BILLING.SUBSCRIPTION.UPDATED webhook.
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!paypalConfigured()) return NextResponse.json({ error: 'paypal_not_configured' }, { status: 503 });

  const body = (await req.json().catch(() => ({}))) as { billing?: string };
  const targetBilling = body?.billing === 'annual' ? 'annual' : body?.billing === 'monthly' ? 'monthly' : null;
  if (!targetBilling) {
    return NextResponse.json({ error: 'invalid_input', hint: "billing must be 'monthly' or 'annual'" }, { status: 400 });
  }

  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (!row?.paypal_subscription_id) {
    return NextResponse.json({ error: 'no_subscription', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }
  if (row.tier === 'plus') {
    return NextResponse.json({ error: 'already_plus' }, { status: 409 });
  }
  if (row.status === 'cancel_at_period_end') {
    return NextResponse.json({ error: 'subscription_cancelling', hint: 'subscription ends at period end; re-subscribe after it expires' }, { status: 409 });
  }
  if (row.plan !== targetBilling) {
    // PayPal revise cannot change the billing cycle frequency; switching monthly<->annual
    // requires cancel + new checkout. Don't silently do the wrong thing.
    return NextResponse.json(
      { error: 'billing_cycle_change_unsupported', hint: 'cycle switch (monthly <-> annual) is not supported by upgrade; cancel and re-subscribe, or contact support' },
      { status: 409 },
    );
  }

  const newPlan = targetBilling === 'annual' ? 'plus-annual' : 'plus-monthly';

  const revise = await reviseSubscription(row.paypal_subscription_id, newPlan);
  if (!revise.ok) return NextResponse.json({ error: revise.error }, { status: 502 });

  // annual: one-time top-up for remaining whole months (floor), floored fraction is free
  let topUp = { months: 0, amountUsd: '0.00' };
  let topUpUrl: string | null = null;
  if (targetBilling === 'annual' && row.current_period_end) {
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
    freeDays: targetBilling === 'annual' ? 'Fractional month left is on us' : null,
  });
}
