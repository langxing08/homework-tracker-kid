-- Migration 0008: subscription history + period start on GET.
-- subscription_history: append-only ledger of subscription state changes.
CREATE TABLE IF NOT EXISTS subscription_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  parent_workspace_id TEXT NOT NULL,
  paypal_subscription_id TEXT,
  tier TEXT NOT NULL,                -- basic | plus | free
  plan TEXT,                         -- monthly | annual
  status TEXT NOT NULL,              -- active | cancel_at_period_end | expired | switched
  period_start TEXT,
  period_end TEXT,
  note TEXT,                         -- human-readable change description
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sub_history_ws ON subscription_history(parent_workspace_id, created_at);
