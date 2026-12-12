-- Migration 0011: owner analytics tags in the site's D1 settings
-- (Change '统计装到正式站：plausible、ga4、clarity、gtm'; pattern: 0010).
-- Shipsite manages no lib/site-config.json for this site, so the supplied
-- tags are stored once here and read back through src/lib/site-config.ts.
-- One row per settings key; value is the JSON object verbatim.
-- Idempotent: CREATE IF NOT EXISTS + upsert on the primary key.

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,               -- JSON value, read verbatim by the settings reader
  updated_at TEXT NOT NULL           -- ISO time of the last upsert
);

INSERT INTO site_settings (key, value, updated_at)
VALUES (
  'analyticsTags',
  '{"ga4":"G-VCP3SSZTPK","clarity":"ypvizpzor6","cloudflare":"eeb78cca051241aabe7fad3847a3db58","gtm":"GTM-KSMMDL6Q","plausible":{"src":"https://plausible.shipsolo.io/js/script.js","domain":"homework-kid.online"}}',
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
)
ON CONFLICT(key) DO UPDATE SET
  value = excluded.value,
  updated_at = excluded.updated_at;
