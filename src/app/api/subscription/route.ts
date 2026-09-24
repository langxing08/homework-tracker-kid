import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { effectiveTier, getSubscriptionRow, getSubscriptionHistory, reconcileFromPayPal, annualTopUp } from '@/lib/server/subscription';
import { paypalConfigured } from '@/lib/server/paypal';

/** GET /api/subscription — tier, status, period end. Reconciles from PayPal as fallback (design/12 D4). */
export async function GET(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const row = await getSubscriptionRow(db, ctx.workspaceId);
  let tier = await effectiveTier(db, ctx.workspaceId, ctx.trialEndsAt ?? new Date(0).toISOString());

  // webhook-missed fallback: live check (only when a paypal subscription exists).
  // Skipped after a refund: PayPal-side CANCELLED would otherwise re-map to
  // cancel_at_period_end and resurrect entitlements (design/08 §4.5).
  const refunded = row ? await db
    .prepare(`SELECT 1 AS x FROM refund WHERE workspace_id = ?1 AND status IN ('pending','completed')`)
    .bind(ctx.workspaceId)
    .first<{ x: number }>() : null;
  if (!refunded && row?.paypal_subscription_id && paypalConfigured()) {
    const live = await reconcileFromPayPal(db, ctx.workspaceId).catch(() => null);
    if (live && live !== tier) tier = live;
  }

  return NextResponse.json({
    tier,
    status: row?.status ?? 'trialing',
    plan: row?.plan ?? null,
    periodStart: row?.current_period_start ?? null,
    currentPeriodEnd: row?.current_period_end ?? ctx.trialEndsAt ?? null,
    trialEndsAt: ctx.trialEndsAt ?? null,
    readOnly: ctx.readOnly,
    paypalConfigured: paypalConfigured(),
    history: await getSubscriptionHistory(db, ctx.workspaceId),
  });
}
