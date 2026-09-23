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

  const body = (await req.json().catch(() => null)) as { plan?: string; billing?: string } | null;
  const plan = body?.plan;
  const billing = body?.billing;
  if (!(plan === 'basic' || plan === 'plus') || !(billing === 'monthly' || billing === 'annual')) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
  }

  // existing active paid subscription? use the upgrade endpoint instead
  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (row?.paypal_subscription_id && (row.status === 'active' || row.status === 'cancel_at_period_end')) {
    return NextResponse.json({ error: 'already_subscribed', hint: 'use /api/subscription/upgrade' }, { status: 409 });
  }

  const r = await createSubscription(`${plan}-${billing}` as PlanKey, ctx.workspaceId);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 502 });
  return NextResponse.json({ subscriptionId: r.subscriptionId, approveUrl: r.approveUrl });
}
