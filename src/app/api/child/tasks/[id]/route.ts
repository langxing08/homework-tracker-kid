import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getChildSession } from '@/lib/server/child-session';
import { isWorkspaceReadOnly } from '@/lib/server/workspace-context';
import { completeChildTask } from '@/lib/server/tasks';

/**
 * PATCH /api/child/tasks/[id] — the child may only mark their own task
 * completed (one-way; PRD 91: no un-completing, no edits, no deletes).
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const session = await getChildSession(db, req.headers.get('cookie'));
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (await isWorkspaceReadOnly(db, session.workspaceId)) {
    return NextResponse.json({ error: 'read_only' }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as { status?: string } | null;
  if (body?.status !== 'completed') {
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
  }

  try {
    const task = await completeChildTask(db, session.workspaceId, session.child.id, id);
    return NextResponse.json({ task });
  } catch (err) {
    const code = err instanceof Error ? err.message : 'update_failed';
    const status = ['not_found', 'forbidden'].includes(code) ? 404 : 400;
    return NextResponse.json({ error: code }, { status });
  }
}
