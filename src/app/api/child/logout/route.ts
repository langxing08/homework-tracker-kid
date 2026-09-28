import { publicOrigin } from '@/lib/server/origin';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getChildSession, revokeChildSession, clearChildSessionCookie } from '@/lib/server/child-session';

/** POST /api/child/logout — revoke the child session. */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (db) await revokeChildSession(db, req.headers.get('cookie'));
  const secure = publicOrigin(req.nextUrl.origin).startsWith('https');
  const res = NextResponse.json({ ok: true });
  res.headers.append('Set-Cookie', clearChildSessionCookie(secure));
  return res;
}
