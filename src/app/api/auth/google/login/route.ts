import { NextRequest, NextResponse } from 'next/server';
import { randomToken, signState } from '@/lib/server/auth';
import { publicOrigin } from '@/lib/server/origin';


const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';

/**
 * GET /api/auth/google/login?redirectTo=/app
 * Redirects the browser to Google's consent screen with a signed state param.
 */
export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.SESSION_SECRET;
  // APP_ORIGIN pins the production origin (needed on the custom domain); preview hosts
  // (workers.dev alias/version URLs) fall back to the request origin so their Google
  // redirect_uri matches the host actually being used.
  const origin = publicOrigin(req.nextUrl.origin);

  if (!clientId || !secret) {
    return NextResponse.json({ error: 'auth_not_configured' }, { status: 500 });
  }

  const redirectTo = sanitizeRedirect(req.nextUrl.searchParams.get('redirectTo') ?? '/app');

  const state = await signState(
    { nonce: randomToken(16), issuedAt: new Date().toISOString(), redirectTo },
    secret,
  );

  const url = new URL(GOOGLE_AUTH_URL);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', `${origin}/api/auth/callback/google`);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('prompt', 'select_account');

  const res = NextResponse.redirect(url);
  return res;
}

function sanitizeRedirect(target: string | null): string {
  if (!target) return '/app';
  if (!target.startsWith('/') || target.startsWith('//')) return '/app';
  return target;
}
