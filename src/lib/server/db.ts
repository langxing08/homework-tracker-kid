/**
 * D1 access helper for OpenNext Cloudflare.
 * Bindings are not on process.env; use getCloudflareContext() (works in
 * route handlers and server components), with .dev.vars fallback for tests.
 * Prefers the DB binding; otherwise uses the one binding exposing the D1
 * API, so settings readers (site-config analyticsTags) keep working
 * whatever the database binding is named.
 */
import { getCloudflareContext } from '@opennextjs/cloudflare';

export async function getDb(): Promise<D1Database | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const bindings = env as unknown as Record<string, unknown>;
    if (isD1Database(bindings.DB)) return bindings.DB;
    // The Worker owns exactly one D1 database (see wrangler.jsonc); follow it
    // even if the binding is renamed.
    for (const value of Object.values(bindings)) {
      if (isD1Database(value)) return value;
    }
    return null;
  } catch {
    return null;
  }
}

function isD1Database(value: unknown): value is D1Database {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as D1Database).prepare === 'function' &&
    typeof (value as D1Database).batch === 'function'
  );
}
