/**
 * D1 access helper for OpenNext Cloudflare.
 * Bindings are not on process.env; use getCloudflareContext() (works in
 * route handlers and server components), with .dev.vars fallback for tests.
 */
import { getCloudflareContext } from '@opennextjs/cloudflare';

export async function getDb(): Promise<D1Database | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { DB?: D1Database }).DB ?? null;
  } catch {
    return null;
  }
}
