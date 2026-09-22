import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';

/** GET /api/workspace — workspace settings for the parent app. */
export async function GET(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const ws = await db
    .prepare(`SELECT trial_ends_at FROM parent_workspace WHERE id = ?1`)
    .bind(ctx.workspaceId)
    .first<{ trial_ends_at: string }>();

  return NextResponse.json({
    autoCopyEnabled: ctx.autoCopyEnabled,
    plan: ctx.plan,
    trialEndsAt: ws?.trial_ends_at ?? null,
  });
}
