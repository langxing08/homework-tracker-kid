import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow } from '@/lib/server/subscription';
import { createCheckout, tierIdOfPlan, waffoConfigured, type WaffoPlanKey } from '@/lib/server/waffo';

/**
 * POST /api/subscription/checkout — body {plan:'basic'|'plus', billing:'monthly'|'annual'}.
 * Creates a Waffo hosted-cashier session and returns its URL: the four SKU
 * amounts ($9.90 / $99 / $19.90 / $199 USD) live on the Waffo products
 * provisioned by scripts/waffo-setup.mjs (WAFFO_PRODUCT_*), so the cashier
 * page always matches the price list, and card data never touches this server.
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!waffoConfigured()) return NextResponse.json({ error: 'waffo_not_configured' }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { plan?: string; billing?: string; autoRenew?: boolean } | null;
  const plan = body?.plan;
  const billing = body?.billing;
  if (!(plan === 'basic' || plan === 'plus') || !(billing === 'monthly' || billing === 'annual')) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
  }
  // autoRenew defaults to true (owner: default continuous billing); explicit false
  // means "buy one period only".
  const autoRenew = body?.autoRenew !== false;

  // existing active paid subscription? use the upgrade endpoint instead
  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (row && (row.status === 'active' || row.status === 'cancel_at_period_end')) {
    return NextResponse.json({ error: 'already_subscribed', hint: 'use /api/subscription/upgrade' }, { status: 409 });
  }

  const origin = process.env.APP_ORIGIN || new URL(req.url).origin;
  const r = await createCheckout({
    tierId: tierIdOfPlan(`${plan}-${billing}` as WaffoPlanKey),
    workspaceId: ctx.workspaceId,
    successUrl: `${origin}/checkout?status=success&plan=${plan}&billing=${billing}`,
    cancelUrl: `${origin}/checkout?status=cancelled&plan=${plan}&billing=${billing}`,
  });
  if (!r.ok) {
    return NextResponse.json({ error: r.error }, { status: r.error === 'waffo_error' ? 502 : 503 });
  }

  if (!autoRenew) {
    // one-period purchase intent (auto-renew off): recorded so renewals can be
    // stopped after the first charge; enforcement for Waffo rows rides on the
    // provider's scheduled-cancel surfaced through the webhook flow.
    await db
      .prepare(`INSERT INTO one_period_purchase (workspace_id, subscription_id, created_at) VALUES (?1, ?2, ?3)
                ON CONFLICT(subscription_id) DO NOTHING`)
      .bind(ctx.workspaceId, r.sessionId, new Date().toISOString())
      .run()
      .catch(() => {});
  }

  // approveUrl/subscriptionId keep the legacy response key names so the
  // existing checkout page keeps working; approveUrl is the Waffo hosted
  // cashier link (no card data on this site).
  return NextResponse.json({
    subscriptionId: r.sessionId,
    approveUrl: r.checkoutUrl,
    checkoutUrl: r.checkoutUrl,
    sessionId: r.sessionId,
    autoRenew,
  });
}
