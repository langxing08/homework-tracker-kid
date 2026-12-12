import rawConfig from '../../lib/site-config.json';
import { getDb } from './server/db';

/** The owner's own site settings (lib/site-config.json), kept current by the owner. */
export interface PlausibleTag {
  /** Full Plausible script URL, e.g. https://plausible.shipsolo.io/js/script.js */
  src: string;
  /** Public site domain the counts are attributed to. */
  domain: string;
}

export interface AnalyticsTags {
  ga4?: string;
  clarity?: string;
  cloudflare?: string;
  gtm?: string;
  plausible?: PlausibleTag;
}

export interface SiteConfig {
  analyticsTags?: AnalyticsTags;
}

/** site_settings.key that holds the analyticsTags JSON (migration 0011). */
const ANALYTICS_TAGS_KEY = 'analyticsTags';

export const siteConfig: SiteConfig = rawConfig as SiteConfig;

/** Analytics tags checked into the repo; the D1 settings row wins over these. */
export const analyticsTags: AnalyticsTags = siteConfig.analyticsTags ?? {};

/**
 * The site's settings: read from the Worker's D1 database (site_settings,
 * migration 0011) with the checked-in lib/site-config.json as fallback for
 * environments without the database (local dev, tests).
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  const tags = await readAnalyticsTags();
  return tags ? { ...siteConfig, analyticsTags: tags } : siteConfig;
}

/**
 * Analytics tags for the measurement loader. The row written by migration
 * 0011 is authoritative: Shipsite manages no lib/site-config.json for this
 * site, so the supplied tags live in D1 and are read back through here.
 */
export async function getAnalyticsTags(): Promise<AnalyticsTags> {
  return (await readAnalyticsTags()) ?? analyticsTags;
}

async function readAnalyticsTags(): Promise<AnalyticsTags | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const row = await db
      .prepare('SELECT value FROM site_settings WHERE key = ?')
      .bind(ANALYTICS_TAGS_KEY)
      .first<{ value: string }>();
    if (!row?.value) return null;
    return JSON.parse(row.value) as AnalyticsTags;
  } catch {
    return null; // pre-0011 database or unreadable row: use the fallback
  }
}
