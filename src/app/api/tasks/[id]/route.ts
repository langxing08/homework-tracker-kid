import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { deleteTask, updateTask, type TaskInput } from '@/lib/server/tasks';

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/tasks/:id — edit a pending, non-overdue task. */
export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const body = (await req.json().catch(() => null)) as Partial<TaskInput> | null;
  if (!body) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });

  const result = await updateTask(db, ctx.workspaceId, ctx.timezone, id, body);
  if (!result.ok) {
    const status = result.error === 'not_found' ? 404 : result.error === 'locked_status' ? 409 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ task: result.task });
}

/** DELETE /api/tasks/:id — delete a pending, non-overdue task. */
export async function DELETE(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const result = await deleteTask(db, ctx.workspaceId, ctx.timezone, id);
  if (!result.ok) {
    const status = result.error === 'not_found' ? 404 : result.error === 'locked_status' ? 409 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ ok: true });
}
