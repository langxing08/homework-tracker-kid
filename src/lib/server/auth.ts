/**
 * Server-side auth utilities: session tokens, hashing, OAuth state.
 * Runs in the Workers runtime (Web Crypto only, no Node crypto).
 */

export const PARENT_SESSION_COOKIE = 'ht_parent_session';
export const SESSION_TTL_DAYS = 30;

const encoder = new TextEncoder();

export function randomToken(bytes = 32): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Constant-time-ish string compare (length leak is acceptable for hex digests). */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function plusDays(days: number, from = new Date()): Date {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

export interface OAuthState {
  nonce: string;
  // ISO timestamps bounding validity
  issuedAt: string;
  redirectTo?: string;
}

/** Signed OAuth state (nonce + redirect target), HMAC with SESSION_SECRET. */
export async function signState(state: OAuthState, secret: string): Promise<string> {
  const payload = btoa(JSON.stringify(state));
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const sigHex = Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
  return `${payload}.${sigHex}`;
}

export async function verifyState(signed: string, secret: string, maxAgeMs = 10 * 60 * 1000): Promise<OAuthState | null> {
  const dot = signed.lastIndexOf('.');
  if (dot < 0) return null;
  const payload = signed.slice(0, dot);
  const sigHex = signed.slice(dot + 1);
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const expected = Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
  if (!timingSafeEqual(sigHex, expected)) return null;
  try {
    const state = JSON.parse(atob(payload)) as OAuthState;
    if (Date.now() - Date.parse(state.issuedAt) > maxAgeMs) return null;
    return state;
  } catch {
    return null;
  }
}

export interface ParentSessionRow {
  id: string;
  parent_account_id: string;
  session_token_hash: string;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
}

export interface ParentAccountRow {
  id: string;
  google_subject: string;
  email: string | null;
  display_name: string | null;
}

/** Resolve the parent account from the session cookie. Returns null when unauthenticated. */
export async function getParentAccount(
  db: D1Database,
  cookieHeader: string | null,
): Promise<ParentAccountRow | null> {
  if (!cookieHeader) return null;
  const cookies = parseCookies(cookieHeader);
  const raw = cookies.get(PARENT_SESSION_COOKIE);
  if (!raw) return null;
  const tokenHash = await sha256Hex(raw);
  const row = await db
    .prepare(
      `SELECT s.id AS session_id, s.expires_at, s.revoked_at, a.id, a.google_subject, a.email, a.display_name, a.deleted_at
       FROM parent_session s JOIN parent_account a ON a.id = s.parent_account_id
       WHERE s.session_token_hash = ?1`,
    )
    .bind(tokenHash)
    .first<ParentSessionRow & ParentAccountRow & { deleted_at: string | null }>();
  if (!row) return null;
  if (row.revoked_at) return null;
  if (Date.parse(row.expires_at) <= Date.now()) return null;
  if (row.deleted_at) return null;
  return { id: row.id, google_subject: row.google_subject, email: row.email, display_name: row.display_name };
}

export function parseCookies(header: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k) map.set(k, decodeURIComponent(v));
  }
  return map;
}

export function sessionCookie(token: string, secure: boolean, maxAgeSeconds: number): string {
  const parts = [
    `${PARENT_SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function clearSessionCookie(secure: boolean): string {
  const parts = [`${PARENT_SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}
