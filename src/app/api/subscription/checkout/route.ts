import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow } from '@/lib/server/subscription';
import { createSubscription, paypalConfigured, type PlanKey } from '@/lib/server/paypal';

/** POST /api/subscription/checkout — body {plan:'basic'|'plus', billing:'monthly'|'annual'}; returns PayPal approve URL. */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!paypalConfigured()) return NextResponse.json({ error: 'paypal_not_configured' }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { plan?: string; billing?: string; autoRenew?: boolean } | null;
  const plan = body?.plan;
  const billing = body?.billing;
  if (!(plan === 'basic' || plan === 'plus') || !(billing === 'monthly' || billing === 'annual')) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
  }
  // autoRenew defaults to true (owner: default continuous billing); explicit false
  // means "buy one period only": after approval the sub is cancelled at period end.
  const autoRenew = body?.autoRenew !== false;

  // existing active paid subscription? use the upgrade endpoint instead
  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (row?.paypal_subscription_id && (row.status === 'active' || row.status === 'cancel_at_period_end')) {
    return NextResponse.json({ error: 'already_subscribed', hint: 'use /api/subscription/upgrade' }, { status: 409 });
  }

  const r = await createSubscription(`${plan}-${billing}` as PlanKey, ctx.workspaceId);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 502 });

  if (!autoRenew) {
    // one-period purchase: cancel at period end immediately after creation.
    // PayPal subscriptions can't be created as "single charge"; cancelling an
    // APPROVAL_PENDING sub marks it cancel-at-period-end once activated, so the
    // first charge still happens and nothing renews afterwards.
    const { cancelSubscription } = await import('@/lib/server/paypal');
    const c = await cancelSubscription(r.subscriptionId, 'One-period purchase (auto-renew off at checkout)');
    if (!c.ok) return NextResponse.json({ error: 'paypal_error', hint: 'one-period cancel failed' }, { status: 502 });
    // record intent so ACTIVATED marks the row cancel_at_period_end even if the
    // CANCELLED webhook races ahead of it
    await db
      .prepare(`INSERT INTO one_period_purchase (workspace_id, subscription_id, created_at) VALUES (?1, ?2, ?3)
                ON CONFLICT(subscription_id) DO NOTHING`)
      .bind(ctx.workspaceId, r.subscriptionId, new Date().toISOString())
      .run()
      .catch(() => {});
  }

  return NextResponse.json({ subscriptionId: r.subscriptionId, approveUrl: r.approveUrl, autoRenew });
}
