import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { createTask, listTasks, type TaskInput } from '@/lib/server/tasks';

/** GET /api/tasks?childId=... — workspace tasks (all children by default). */
export async function GET(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const childId = req.nextUrl.searchParams.get('childId') ?? undefined;
  const tasks = await listTasks(db, ctx.workspaceId, ctx.timezone, childId);
  return NextResponse.json({ tasks });
}

/** POST /api/tasks — create (validates PRD 6.1 + daily limit). */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const body = (await req.json().catch(() => null)) as TaskInput | null;
  if (!body) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });

  const result = await createTask(db, ctx.workspaceId, ctx.plan, ctx.timezone, body);
  if (!result.ok) {
    const status =
      result.error === 'daily_limit_reached' ? 429 :
      result.error === 'child_not_found' ? 404 :
      ['date_out_of_range', 'class_requires_time', 'title_too_long', 'description_too_long', 'subject_too_long'].includes(result.error) ? 400 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ task: result.task }, { status: 201 });
}
