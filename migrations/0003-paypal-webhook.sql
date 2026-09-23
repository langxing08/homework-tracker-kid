-- Migration 0003 (design/12 Phase 5): PayPal webhook idempotency + optimistic upgrade window.

CREATE TABLE IF NOT EXISTS webhook_event (
  id TEXT PRIMARY KEY,          -- PayPal event id
  received_at TEXT NOT NULL
);

ALTER TABLE subscription ADD COLUMN pending_upgrade_tier TEXT;   -- 'basic'|'plus' optimistic grant
ALTER TABLE subscription ADD COLUMN pending_upgrade_expires TEXT; -- 24h window (design/12 D4)
