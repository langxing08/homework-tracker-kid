import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getChildSession } from '@/lib/server/child-session';
import { ackReminder } from '@/lib/server/reminders';

/** POST /api/child/reminders/ack — mark a reminder read (idempotent). */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const session = await getChildSession(db, req.headers.get('cookie'));
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  if (!body?.id) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });

  await ackReminder(db, session.child.id, body.id);
  return NextResponse.json({ ok: true });
}
