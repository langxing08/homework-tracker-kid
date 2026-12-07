-- Migration 0010: site event record (owner-accounts.md 'Events').
-- One row per recorded site event (page_view and key events); id is
-- 'evt_' + 16 hex chars, props is a JSON string.

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY CHECK (id LIKE 'evt_%' AND LENGTH(id) = 20),
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT,                                  -- JSON object string, nullable
  occurred_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred
  ON shipsite_events(occurred_at);

