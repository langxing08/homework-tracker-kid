-- Migration 0012: analytics ids as columns of the site's own settings
-- (Change '统计收尾：站点设置存统计 id + D1 迁移 + Clarity 事件调用'; pattern: 0011).
-- site_settings keeps the whole analyticsTags JSON under one key (0011); this
-- adds a dedicated singleton row so the five analytics ids can be saved as a
-- whole without changing that key's semantics. Seeded once from the
-- analyticsTags key so the ids supplied at launch live in the site settings.
-- Idempotent: CREATE IF NOT EXISTS + INSERT ... ON CONFLICT DO NOTHING.

CREATE TABLE IF NOT EXISTS site_analytics_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),  -- singleton settings row
  ga4_measurement_id TEXT,                -- GA4 Measurement ID, e.g. G-VCP3SSZTPK
  clarity_project_id TEXT,                -- Microsoft Clarity project id
  gtm_container_id TEXT,                  -- GTM container id, e.g. GTM-KSMMDL6Q
  cloudflare_beacon_token TEXT,           -- Cloudflare Web Analytics beacon token
  plausible_domain TEXT,                  -- Plausible domain counts are attributed to
  updated_at TEXT NOT NULL                -- ISO time of the last upsert
);

INSERT INTO site_analytics_settings (
  id, ga4_measurement_id, clarity_project_id, gtm_container_id,
  cloudflare_beacon_token, plausible_domain, updated_at
)
SELECT
  1,
  json_extract(value, '$.ga4'),
  json_extract(value, '$.clarity'),
  json_extract(value, '$.gtm'),
  json_extract(value, '$.cloudflare'),
  json_extract(value, '$.plausible.domain'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM site_settings
WHERE key = 'analyticsTags'
ON CONFLICT(id) DO NOTHING;
