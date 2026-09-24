-- Migration 0007: one-period purchase intent (auto-renew unchecked at checkout).
-- Lets ACTIVATED/CANCELLED webhook handlers agree on cancel_at_period_end regardless
-- of webhook ordering.
CREATE TABLE IF NOT EXISTS one_period_purchase (
  subscription_id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);
