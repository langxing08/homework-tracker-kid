import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { copyWeekForWorkspace } from '@/lib/server/copy-week';
import { workspaceToday, weekStartOfLike } from '@/lib/server/copy-shared';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** POST /api/tasks/copy-to-next-week — manual copy of a week (default: current). */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as { weekStart?: string };
  const today = workspaceToday(ctx.timezone);
  const weekStart = body.weekStart && DATE_RE.test(body.weekStart)
    ? weekStartOfLike(body.weekStart)
    : weekStartOfLike(today);

  const result = await copyWeekForWorkspace(db, ctx.workspaceId, weekStart, ctx.plan);
  return NextResponse.json(result);
}
