import { publicOrigin } from '@/lib/server/origin';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { sha256Hex } from '@/lib/server/auth';
import {
  childSessionCookie,
  createChildSession,
  verifyPin,
} from '@/lib/server/child-session';

/**
 * /api/child/[workspace_token]/verify-pin
 *  - GET: probe the link — returns the family (workspace) display name.
 *  - POST body { pin }: whichever child's PIN matches defines the session.
 *    Sets the child session cookie on success.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ workspace_token: string }> }) {
  const { workspace_token } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  // probe the workspace behind the entry link so the PIN page can show the family name
  const probe = await db
    .prepare(
      `SELECT w.id AS id FROM parent_workspace w
       WHERE w.child_access_token_hash = ?1 AND w.deleted_at IS NULL`,
    )
    .bind(await sha256Hex(workspace_token))
    .first<{ id: string }>();
  if (!probe) return NextResponse.json({ error: 'invalid_token' }, { status: 404 });
  return NextResponse.json({ familyName: 'your family' });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ workspace_token: string }> }) {
  const { workspace_token } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });

  const body = (await req.json().catch(() => null)) as { pin?: string } | null;
  if (!body?.pin) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });

  const result = await verifyPin(db, workspace_token, body.pin);
  if (!result.ok) {
    const status = result.error === 'invalid_token' ? 404 : result.error === 'locked' ? 429 : 401;
    return NextResponse.json(
      { error: result.error, attemptsLeft: result.attemptsLeft, lockedUntil: result.lockedUntil },
      { status },
    );
  }

  const session = await createChildSession(db, result.workspaceId, result.child.id);
  const secure = publicOrigin(req.nextUrl.origin).startsWith('https');
  const res = NextResponse.json({ child: result.child });
  res.headers.append('Set-Cookie', childSessionCookie(session.token, secure));
  return res;
}
