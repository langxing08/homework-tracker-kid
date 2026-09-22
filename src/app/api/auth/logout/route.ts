import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { PARENT_SESSION_COOKIE, clearSessionCookie, nowIso, parseCookies, sha256Hex } from '@/lib/server/auth';


/**
 * POST /api/auth/logout — revoke the current parent session server-side and
 * clear the cookie.
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  const cookieHeader = req.headers.get('cookie');
  if (db && cookieHeader) {
    const raw = parseCookies(cookieHeader).get(PARENT_SESSION_COOKIE);
    if (raw) {
      const tokenHash = await sha256Hex(raw);
      await db
        .prepare(`UPDATE parent_session SET revoked_at = ?1 WHERE session_token_hash = ?2`)
        .bind(nowIso(), tokenHash)
        .run();
    }
  }
  const secure = req.nextUrl.origin.startsWith('https');
  const res = NextResponse.json({ ok: true });
  res.headers.append('Set-Cookie', clearSessionCookie(secure));
  return res;
}
