import { publicOrigin } from '@/lib/server/origin';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { decryptString, randomAccessToken } from '@/lib/server/crypto';
import { sha256Hex } from '@/lib/server/auth';

async function sessionSecret(): Promise<string | null> {
  const { getCloudflareContext } = await import('@opennextjs/cloudflare');
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { SESSION_SECRET?: string }).SESSION_SECRET ?? null;
  } catch {
    return null;
  }
}

/**
 * GET /api/child-access — entry link (with token) for the parent Settings page.
 * POST /api/child-access — regenerate token (old link + PIN sessions invalidated).
 */
export async function GET(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const secret = await sessionSecret();
  if (!secret) return NextResponse.json({ error: 'not_configured' }, { status: 500 });

  const ws = await db
    .prepare(`SELECT child_access_token_encrypted FROM parent_workspace WHERE id = ?1`)
    .bind(ctx.workspaceId)
    .first<{ child_access_token_encrypted: string | null }>();
  const token = ws?.child_access_token_encrypted ? await decryptString(ws.child_access_token_encrypted, secret) : null;
  const origin = publicOrigin(req.nextUrl.origin);
  return NextResponse.json({ entryUrl: token ? `${origin}/child/access?token=${token}` : null });
}

export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });
  const secret = await sessionSecret();
  if (!secret) return NextResponse.json({ error: 'not_configured' }, { status: 500 });

  // Ensure default child has a PIN (backfill for workspaces created in Phase 1)
  const pinless = await db
    .prepare(
      `SELECT id FROM child WHERE parent_workspace_id = ?1 AND deleted_at IS NULL
       AND (pin_encrypted IS NULL OR pin_encrypted = '')`,
    )
    .bind(ctx.workspaceId)
    .all<{ id: string }>();
  if (pinless.results?.length) {
    const { encryptString, randomPin } = await import('@/lib/server/crypto');
    for (const row of pinless.results) {
      const pin = randomPin();
      const enc = await encryptString(pin, secret);
      await db
        .prepare(`UPDATE child SET pin_encrypted = ?1 WHERE id = ?2`)
        .bind(enc, row.id)
        .run();
    }
  }

  const token = randomAccessToken();
  const tokenHash = await sha256Hex(token);
  const { encryptString } = await import('@/lib/server/crypto');
  const tokenEncrypted = await encryptString(token, secret);
  await db
    .prepare(
      `UPDATE parent_workspace SET child_access_token_hash = ?1, child_access_token_encrypted = ?2 WHERE id = ?3`,
    )
    .bind(tokenHash, tokenEncrypted, ctx.workspaceId)
    .run();
  // regenerate = old link dies + all child sessions revoked (PRD 11.2)
  await db.prepare(`UPDATE child_session SET revoked_at = ?1 WHERE parent_workspace_id = ?2`)
    .bind(new Date().toISOString(), ctx.workspaceId)
    .run();

  const origin = publicOrigin(req.nextUrl.origin);
  return NextResponse.json({ entryUrl: `${origin}/child/access?token=${token}` });
}
