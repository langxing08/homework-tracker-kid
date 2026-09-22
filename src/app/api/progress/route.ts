import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getProgress } from '@/lib/server/progress';
import { childInWorkspace } from '@/lib/server/guard';

/** GET /api/progress?childId=... — week summary + streak + stars + history window. */
export async function GET(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const childId = req.nextUrl.searchParams.get('childId') ?? '';
  const week = req.nextUrl.searchParams.get('week') ?? undefined;
  if (!childId) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
  if (!(await childInWorkspace(db, ctx.workspaceId, childId))) {
    return NextResponse.json({ error: 'child_not_found' }, { status: 404 });
  }

  const data = await getProgress(db, ctx.workspaceId, ctx.timezone, ctx.plan, childId, week);
  if (!data) return NextResponse.json({ error: 'child_not_found' }, { status: 404 });
  return NextResponse.json(data);
}
