-- Migration 0013: Waffo subscription layer (payment provider switch PayPal -> Waffo).
-- Adds nullable Waffo order/subscription id columns to `subscription`. The legacy
-- paypal_subscription_id column stays untouched so PayPal-era rows, the refund
-- ledger and subscription_history keep resolving through it.
-- webhook_event gains waffo_event_id with a UNIQUE index so redelivery of the
-- same Waffo event fails its INSERT and is treated as a replay (dedup).
-- SQLite UNIQUE permits many NULLs, so PayPal-era event rows are unaffected.

ALTER TABLE subscription ADD COLUMN waffo_order_id TEXT;
ALTER TABLE subscription ADD COLUMN waffo_subscription_id TEXT;

ALTER TABLE webhook_event ADD COLUMN waffo_event_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_webhook_event_waffo_event_id ON webhook_event (waffo_event_id);
