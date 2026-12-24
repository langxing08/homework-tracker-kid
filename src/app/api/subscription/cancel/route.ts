import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getSubscriptionRow } from '@/lib/server/subscription';
import { waffoCancelSubscription } from '@/lib/server/refund';
import { waffoConfigured } from '@/lib/server/waffo';

/** POST /api/subscription/cancel — turns auto-renew off on the Waffo subscription (entitlements kept until period end). */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!waffoConfigured()) return NextResponse.json({ error: 'waffo_not_configured' }, { status: 503 });

  const row = await getSubscriptionRow(db, ctx.workspaceId);
  if (!row?.waffo_subscription_id) return NextResponse.json({ error: 'no_subscription' }, { status: 409 });
  if (row.status === 'cancel_at_period_end') return NextResponse.json({ ok: true, already: true });

  const r = await waffoCancelSubscription(row.waffo_subscription_id, 'User requested cancellation');
  if (!r.ok) return NextResponse.json({ error: 'waffo_error' }, { status: 502 });

  // optimistic local mark; Waffo's subscription.cancelled webhook confirms it
  // (applyWaffoCancel also clears any pending upgrade and writes history)
  await db
    .prepare(`UPDATE subscription SET status='cancel_at_period_end', updated_at=?2 WHERE parent_workspace_id=?1`)
    .bind(ctx.workspaceId, new Date().toISOString())
    .run();
  return NextResponse.json({ ok: true });
}
