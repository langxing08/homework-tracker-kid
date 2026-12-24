import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow } from '@/lib/server/subscription';
import { createCheckout, tierIdOfPlan, waffoConfigured, type WaffoPlanKey } from '@/lib/server/waffo';
import { waffoCancelSubscription } from '@/lib/server/refund';

/**
 * POST /api/subscription/switch — billing-cycle switch (monthly -> annual), design/14.
 * Waffo model (owner spec: switch = cancel + new purchase): the monthly is set
 * to cancel at period end (coverage kept) and a fresh hosted-cashier purchase
 * of the annual SKU starts on payment — the checkout.completed webhook replaces
 * the row money-first. The stale-cancel guard in applyWaffoCancel keeps the old
 * subscription's cancel event from parking the new entitlements.
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!waffoConfigured()) return NextResponse.json({ error: 'waffo_not_configured' }, { status: 503 });

  const body = (await req.json().catch(() => ({}))) as { plan?: string };
  const plan = body?.plan === 'plus' ? 'plus' : body?.plan === 'basic' ? 'basic' : null;
  if (!plan) {
    return NextResponse.json({ error: 'invalid_input', hint: "plan must be 'basic' or 'plus'" }, { status: 400 });
  }

  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (!row?.waffo_subscription_id) {
    return NextResponse.json({ error: 'no_subscription', hint: 'use /api/subscription/checkout' }, { status: 409 });
  }
  if (row.plan !== 'monthly') {
    return NextResponse.json({ error: 'already_annual', hint: 'already on annual billing' }, { status: 409 });
  }
  if (row.status === 'cancel_at_period_end') {
    return NextResponse.json({ error: 'subscription_cancelling', hint: 'subscription ends at period end; re-subscribe after it expires' }, { status: 409 });
  }
  const periodEnd = row.current_period_end;
  if (!periodEnd || Date.parse(periodEnd) <= Date.now() + 86_400_000) {
    // less than a day left: nothing to defer — plain checkout handles it
    return NextResponse.json({ error: 'period_too_short', hint: 'use /api/subscription/checkout instead' }, { status: 409 });
  }

  const origin = process.env.APP_ORIGIN || new URL(req.url).origin;
  // create the annual purchase FIRST: if the cashier session fails, the running
  // monthly stays untouched
  const checkout = await createCheckout({
    tierId: tierIdOfPlan(`${plan}-annual` as WaffoPlanKey),
    workspaceId: ctx.workspaceId,
    successUrl: `${origin}/checkout?status=success&plan=${plan}&billing=annual`,
    cancelUrl: `${origin}/checkout?status=cancelled&plan=${plan}&billing=annual`,
  });
  if (!checkout.ok) {
    return NextResponse.json({ error: checkout.error }, { status: checkout.error === 'waffo_error' ? 502 : 503 });
  }

  const cancel = await waffoCancelSubscription(row.waffo_subscription_id, 'Switched to annual billing');
  if (!cancel.ok) return NextResponse.json({ error: 'waffo_error' }, { status: 502 });

  // optimistic: old monthly stops at period end; the annual activation webhook
  // (checkout.completed) flips plan/tier money-first
  await db
    .prepare(`UPDATE subscription SET status='cancel_at_period_end', updated_at=?2 WHERE parent_workspace_id=?1`)
    .bind(ctx.workspaceId, new Date().toISOString())
    .run();

  return NextResponse.json({
    approveUrl: checkout.checkoutUrl,
    checkoutUrl: checkout.checkoutUrl,
    sessionId: checkout.sessionId,
    oldPlanEndsOn: periodEnd,
  });
}
