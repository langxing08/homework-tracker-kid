import { publicOrigin } from '@/lib/server/origin';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import {
  PARENT_SESSION_COOKIE,
  SESSION_TTL_DAYS,
  nowIso,
  plusDays,
  randomToken,
  sessionCookie,
  sha256Hex,
  verifyState,
} from '@/lib/server/auth';
import { bootstrapWorkspace } from '@/lib/server/workspace';


interface GoogleTokenResponse {
  access_token: string;
  id_token: string;
  token_type: string;
  error?: string;
}

interface GoogleIdTokenClaims {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
}

/**
 * GET /api/auth/callback/google
 * Exchanges the auth code, verifies the id_token against Google's tokeninfo
 * endpoint, then idempotently bootstraps workspace + default child and issues
 * a parent session cookie.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const code = url.searchParams.get('code');
  const stateParam = url.searchParams.get('state');
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const secret = process.env.SESSION_SECRET;
  const origin = publicOrigin(url.origin);

  if (!clientId || !clientSecret || !secret) {
    return redirectToError(origin, 'auth_not_configured');
  }
  if (url.searchParams.get('error')) {
    return redirectToError(origin, 'google_error');
  }
  if (!code || !stateParam) {
    return redirectToError(origin, 'missing_code_or_state');
  }

  const state = await verifyState(stateParam, secret);
  if (!state) {
    return redirectToError(origin, 'invalid_state');
  }

  // Exchange code for tokens
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: `${origin}/api/auth/callback/google`,
      grant_type: 'authorization_code',
    }),
  });
  if (!tokenRes.ok) return redirectToError(origin, 'token_exchange_failed');
  const tokens = (await tokenRes.json()) as GoogleTokenResponse;
  if (!tokens.id_token) return redirectToError(origin, 'missing_id_token');

  // Verify id_token server-side via tokeninfo (audience + issuer check)
  const infoRes = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokens.id_token)}`,
  );
  if (!infoRes.ok) return redirectToError(origin, 'id_token_invalid');
  const claims = (await infoRes.json()) as GoogleIdTokenClaims & { aud?: string; iss?: string };
  if (!claims.sub || claims.aud !== clientId) {
    return redirectToError(origin, 'id_token_aud_mismatch');
  }
  if (claims.iss && claims.iss !== 'accounts.google.com' && claims.iss !== 'https://accounts.google.com') {
    return redirectToError(origin, 'id_token_iss_mismatch');
  }

  // Idempotent bootstrap
  const db = await getDb();
  if (!db) return redirectToError(origin, 'db_unavailable');

  const email = claims.email_verified ? (claims.email ?? null) : null;
  try {
    await bootstrapWorkspace(db, claims.sub, email, claims.name ?? null);
  } catch (err) {
    console.error('workspace bootstrap failed', err);
    return redirectToError(origin, 'bootstrap_failed');
  }

  // Issue session: look up the account again to bind the session row
  const account = await db
    .prepare(`SELECT id FROM parent_account WHERE google_subject = ?1`)
    .bind(claims.sub)
    .first<{ id: string }>();
  if (!account) return redirectToError(origin, 'account_missing');

  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  await db
    .prepare(
      `INSERT INTO parent_session (id, parent_account_id, session_token_hash, created_at, expires_at)
       VALUES (?1, ?2, ?3, ?4, ?5)`,
    )
    .bind(crypto.randomUUID(), account.id, tokenHash, nowIso(), plusDays(SESSION_TTL_DAYS).toISOString())
    .run();

  const secure = origin.startsWith('https');
  const res = NextResponse.redirect(`${origin}${state.redirectTo ?? '/app'}`);
  res.headers.append('Set-Cookie', sessionCookie(token, secure, SESSION_TTL_DAYS * 86400));
  return res;
}

function redirectToError(origin: string, code: string) {
  return NextResponse.redirect(`${origin}/login?error=${code}`);
}
