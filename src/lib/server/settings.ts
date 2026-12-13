/**
 * Server-side site settings reader for the keys the site's own code needs
 * (site_settings table, migration 0011; rows written by the migrations
 * beside it). Shipsite manages no lib/site-config.json for this site, so
 * supplied ids live once in the D1 database the Worker already binds
 * (whatever its binding name — see src/lib/server/db.ts) and are read back
 * through here. Missing or unreadable rows resolve to null so callers fall
 * back gracefully (same contract as readAnalyticsTags in
 * src/lib/site-config.ts).
 */

import { getDb } from './db';

/** site_settings.key that holds the Microsoft Clarity project id (migration 0012). */
const CLARITY_KEY = 'clarity';

/**
 * The Microsoft Clarity project id stored by migration 0012, or null when
 * it is not stored/unreadable (pre-0012 database, local dev without D1,
 * tests). This is the id src/components/analytics-loader.tsx uses to load
 * the Clarity tag on the live site.
 */
export async function getClarityId(): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const row = await db
      .prepare('SELECT value FROM site_settings WHERE key = ?')
      .bind(CLARITY_KEY)
      .first<{ value: string }>();
    return row?.value || null;
  } catch {
    return null; // pre-0011 database or unreadable row: nothing stored here
  }
}
