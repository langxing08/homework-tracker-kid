import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getChildSession } from '@/lib/server/child-session';
import { listTasks } from '@/lib/server/tasks';

/** GET /api/child/tasks — tasks + live balance of the PIN-authenticated child. */
export async function GET(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const session = await getChildSession(db, req.headers.get('cookie'));
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const tasks = await listTasks(db, session.workspaceId, 'America/Los_Angeles', session.child.id);
  const { getBalance } = await import('@/lib/server/points');
  const balance = await getBalance(db, session.workspaceId, session.child.id);
  return NextResponse.json({ child: session.child, tasks, balance });
}
