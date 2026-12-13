-- Migration 0012: Microsoft Clarity project id in the site's D1 settings
-- (Change '统计装到正式站：clarity'; key/value pattern: 0011-analytics-tags.sql).
-- Shipsite manages no lib/site-config.json for this site, so the supplied
-- Clarity project id is stored once here in site_settings and read back
-- through the server settings reader (src/lib/server/settings.ts). The
-- analyticsTags row (0011) carries the same id for the measurement loader;
-- this row is the settings record for Clarity itself.
-- Idempotent: upsert on the primary key.

INSERT INTO site_settings (key, value, updated_at)
VALUES (
  'clarity',
  'ypvizpzor6',
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
)
ON CONFLICT(key) DO UPDATE SET
  value = excluded.value,
  updated_at = excluded.updated_at;
