import { NextResponse, type NextRequest } from 'next/server';

/**
 * Server-side guard for the parent app: visitors without a parent session cookie
 * are redirected to /login instead of receiving a 200 client-side-redirect page.
 * Cookie presence only — session validity is still enforced by the API layer.
 */
export function middleware(req: NextRequest) {
  const hasSession = Boolean(req.cookies.get('ht_parent_session')?.value);
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url, 307);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*'],
};
