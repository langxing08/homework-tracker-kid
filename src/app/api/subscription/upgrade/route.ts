import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow, annualTopUp } from '@/lib/server/subscription';
import { waffoReviseSubscriptionProduct, waffoCreateTopUpOrder } from '@/lib/server/refund';
import { productOfTier, waffoConfigured } from '@/lib/server/waffo';

/**
 * POST /api/subscription/upgrade — body { billing: 'monthly' | 'annual' } (design/12 D1).
 * Waffo model — Basic→Plus is a direct same-cycle switch:
 *   basic-monthly -> plus-monthly : the running Waffo subscription is pointed at
 *                                   the Plus SKU (WAFFO_PRODUCT_PLUS); no charge
 *                                   this cycle, next renewal bills $19.90
 *   basic-annual  -> plus-annual  : same direct switch + a one-time top-up order
 *                                   for the difference: remaining whole months × $10
 *                                   (floored; the fractional month is free)
 *   monthly <-> annual            : not an upgrade — 409, use /api/subscription/switch
 * Free users must use /api/subscription/checkout.
 * Tier flips optimistically (D4) until the period end and is confirmed
 * money-first by the renewal webhook (invoice.paid carries the Plus SKU).
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!waffoConfigured()) return NextResponse.json({ error: 'waffo_not_configured' }, { status: 503 });

  const body = (await req.json().catch(() => ({}))) as { billing?: string };
  const targetBilling = body?.billing === 'annual' ? 'annual' : body?.billing === 'monthly' ? 'monthly' : null;
  if (!targetBilling) {
    return NextResponse.json({ error: 'invalid_input', hint: "billing must be 'monthly' or 'annual'" }, { status: 400 });
  }

  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (!row?.waffo_subscription_id) {
    return NextResponse.json({ error: 'no_subscription', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }
  if (row.tier === 'plus') {
    return NextResponse.json({ error: 'already_plus' }, { status: 409 });
  }
  if (row.status === 'cancel_at_period_end') {
    return NextResponse.json({ error: 'subscription_cancelling', hint: 'subscription ends at period end; re-subscribe after it expires' }, { status: 409 });
  }
  if (row.plan !== targetBilling) {
    // a direct Waffo revise stays within the same billing cycle; monthly<->annual
    // is the switch flow (cancel + new purchase). Don't silently do the wrong thing.
    return NextResponse.json(
      { error: 'billing_cycle_change_unsupported', hint: 'cycle switch (monthly <-> annual) is not supported by upgrade; use /api/subscription/switch' },
      { status: 409 },
    );
  }

  const productId = productOfTier(targetBilling === 'annual' ? 'plus-annual' : 'plus');
  if (!productId) return NextResponse.json({ error: 'product_not_configured' }, { status: 502 });

  const revise = await waffoReviseSubscriptionProduct(row.waffo_subscription_id, productId);
  if (!revise.ok) return NextResponse.json({ error: 'waffo_error' }, { status: 502 });

  // annual: one-time top-up order for remaining whole months (floor) × $10;
  // the floored fraction is free
  let topUp = { months: 0, amountUsd: '0.00' };
  let topUpUrl: string | null = null;
  if (targetBilling === 'annual' && row.current_period_end) {
    topUp = annualTopUp(row.current_period_end);
    if (topUp.months > 0) {
      const origin = process.env.APP_ORIGIN || new URL(req.url).origin;
      const order = await waffoCreateTopUpOrder(ctx.workspaceId, topUp.amountUsd, origin);
      if (order.ok) topUpUrl = order.topUpUrl;
    }
  }

  // optimistic grant (design/12 D4): held until the period end (not a fixed 24h)
  // because the Waffo revise has no intermediate entitlement webhook — the next
  // renewal charge confirms the tier money-first.
  const expires = row.current_period_end ?? new Date(Date.now() + 24 * 3600_000).toISOString();
  await db
    .prepare(`UPDATE subscription SET pending_upgrade_tier='plus', pending_upgrade_expires=?2 WHERE parent_workspace_id=?1`)
    .bind(ctx.workspaceId, expires)
    .run();

  return NextResponse.json({
    approveUrl: topUpUrl,   // hosted payment link when a top-up is due; null = nothing to pay today
    topUpUrl,               // annual top-up payment (null when $0 or monthly)
    topUpMonths: topUp.months,
    topUpAmount: topUp.amountUsd,
    freeDays: targetBilling === 'annual' ? 'Fractional month left is on us' : null,
  });
}
