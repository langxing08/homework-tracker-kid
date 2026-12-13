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

/**
 * The five analytics ids as stored in the site's own settings
 * (site_analytics_settings, migration 0012): one column per id so they can
 * be saved as a whole. Adds storage beside the existing analyticsTags
 * settings key without changing that key's semantics.
 */
export interface AnalyticsSettings {
  /** GA4 Measurement ID, e.g. G-XXXXXXXXXX */
  ga4_measurement_id?: string;
  /** Microsoft Clarity project id */
  clarity_project_id?: string;
  /** GTM container id, e.g. GTM-XXXXXXX */
  gtm_container_id?: string;
  /** Cloudflare Web Analytics beacon token */
  cloudflare_beacon_token?: string;
  /** Plausible public site domain the counts are attributed to */
  plausible_domain?: string;
}

export interface SiteConfig {
  analyticsTags?: AnalyticsTags;
}

/** site_settings.key that holds the analyticsTags JSON (migration 0011). */
const ANALYTICS_TAGS_KEY = 'analyticsTags';

/** Singleton row id in site_analytics_settings (migration 0012). */
const ANALYTICS_SETTINGS_ROW_ID = 1;

export const siteConfig: SiteConfig = rawConfig as SiteConfig;

/** Analytics tags checked into the repo; the D1 settings row wins over these. */
export const analyticsTags: AnalyticsTags = siteConfig.analyticsTags ?? {};

/**
 * The site's settings: analyticsTags come from the site's own settings —
 * the five stored ids (site_analytics_settings, migration 0012) first, then
 * the analyticsTags JSON row (site_settings, migration 0011), then the
 * checked-in lib/site-config.json for environments without the database
 * (local dev, tests).
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  return { ...siteConfig, analyticsTags: await getAnalyticsTags() };
}

/**
 * Analytics tags for the measurement loader, driven by the site's own
 * settings: each of the five ids stored in site_analytics_settings
 * (migration 0012) wins over the analyticsTags JSON row (migration 0011),
 * which wins over the checked-in lib/site-config.json. A vendor renders
 * only when its id is configured somewhere, so an id change needs no code
 * change.
 */
export async function getAnalyticsTags(): Promise<AnalyticsTags> {
  const tags: AnalyticsTags = { ...analyticsTags, ...(await readAnalyticsTags()) };
  const settings = await getAnalyticsSettings();
  if (!settings) return tags;
  if (settings.ga4_measurement_id) tags.ga4 = settings.ga4_measurement_id;
  if (settings.clarity_project_id) tags.clarity = settings.clarity_project_id;
  if (settings.gtm_container_id) tags.gtm = settings.gtm_container_id;
  if (settings.cloudflare_beacon_token) tags.cloudflare = settings.cloudflare_beacon_token;
  if (settings.plausible_domain) {
    // Settings keep only the attribution domain: the script URL stays the
    // one already configured (0011 row or checked-in tag) and falls back to
    // Plausible's canonical script, so the loader can always render the tag
    // from the configured id alone.
    tags.plausible = {
      src: tags.plausible?.src ?? 'https://plausible.io/js/script.js',
      domain: settings.plausible_domain,
    };
  }
  return tags;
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

/**
 * The five analytics ids from the site's own settings (site_analytics_settings,
 * migration 0012). null when there is no database, no row holds an id, or the
 * database predates migration 0012: callers fall back to analyticsTags, so a
 * site with no ids configured behaves exactly as before.
 */
export async function getAnalyticsSettings(): Promise<AnalyticsSettings | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const row = await db
      .prepare(
        `SELECT ga4_measurement_id, clarity_project_id, gtm_container_id,
                cloudflare_beacon_token, plausible_domain
         FROM site_analytics_settings
         WHERE id = ?`,
      )
      .bind(ANALYTICS_SETTINGS_ROW_ID)
      .first<{
        ga4_measurement_id: string | null;
        clarity_project_id: string | null;
        gtm_container_id: string | null;
        cloudflare_beacon_token: string | null;
        plausible_domain: string | null;
      }>();
    if (!row) return null;
    const settings: AnalyticsSettings = {};
    if (row.ga4_measurement_id) settings.ga4_measurement_id = row.ga4_measurement_id;
    if (row.clarity_project_id) settings.clarity_project_id = row.clarity_project_id;
    if (row.gtm_container_id) settings.gtm_container_id = row.gtm_container_id;
    if (row.cloudflare_beacon_token) settings.cloudflare_beacon_token = row.cloudflare_beacon_token;
    if (row.plausible_domain) settings.plausible_domain = row.plausible_domain;
    return Object.keys(settings).length > 0 ? settings : null;
  } catch {
    return null; // pre-0012 database or unreadable row: use the fallback
  }
}

/**
 * Save the five analytics ids as a whole: upsert of the singleton
 * site_analytics_settings row (migration 0012). Ids left unset are stored
 * as NULL, replacing whatever the row held. Resolves false when there is
 * no database (local dev, tests) or the write fails; callers keep the
 * checked-in fallback either way.
 */
export async function saveAnalyticsSettings(settings: AnalyticsSettings): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  try {
    await db
      .prepare(
        `INSERT INTO site_analytics_settings
           (id, ga4_measurement_id, clarity_project_id, gtm_container_id,
            cloudflare_beacon_token, plausible_domain, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           ga4_measurement_id = excluded.ga4_measurement_id,
           clarity_project_id = excluded.clarity_project_id,
           gtm_container_id = excluded.gtm_container_id,
           cloudflare_beacon_token = excluded.cloudflare_beacon_token,
           plausible_domain = excluded.plausible_domain,
           updated_at = excluded.updated_at`,
      )
      .bind(
        ANALYTICS_SETTINGS_ROW_ID,
        settings.ga4_measurement_id ?? null,
        settings.clarity_project_id ?? null,
        settings.gtm_container_id ?? null,
        settings.cloudflare_beacon_token ?? null,
        settings.plausible_domain ?? null,
        new Date().toISOString(),
      )
      .run();
    return true;
  } catch {
    return false; // pre-0012 database or write failure: nothing persisted
  }
}
