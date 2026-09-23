-- Migration 0004: unique constraint on subscription.parent_workspace_id
-- required by processWebhook's INSERT ... ON CONFLICT(parent_workspace_id) upsert (design/12 D2).

CREATE UNIQUE INDEX IF NOT EXISTS idx_subscription_workspace ON subscription(parent_workspace_id);
