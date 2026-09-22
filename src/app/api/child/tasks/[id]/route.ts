import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getChildSession } from '@/lib/server/child-session';
import { setTaskStatus } from '@/lib/server/tasks';

/**
 * PATCH /api/child/tasks/[id] — the child may only toggle their own task's
 * status between pending and completed (no edits to content).
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const session = await getChildSession(db, req.headers.get('cookie'));
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { status?: string } | null;
  if (!body?.status || !['pending', 'completed'].includes(body.status)) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
  }

  try {
    const task = await setTaskStatus(db, session.workspaceId, session.child.id, id, body.status as 'pending' | 'completed');
    return NextResponse.json({ task });
  } catch (err) {
    const code = err instanceof Error ? err.message : 'update_failed';
    const status = ['not_found', 'forbidden'].includes(code) ? 404 : 400;
    return NextResponse.json({ error: code }, { status });
  }
}
