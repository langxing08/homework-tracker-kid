import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getChildSession } from '@/lib/server/child-session';
import { pendingReminders } from '@/lib/server/reminders';

/** GET /api/child/reminders — pending reminders for the child session. */
export async function GET(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const session = await getChildSession(db, req.headers.get('cookie'));
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const reminders = await pendingReminders(db, session.child.id);
  return NextResponse.json({ reminders });
}
