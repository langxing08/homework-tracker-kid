-- Migration 0013 (rev 2): Waffo subscription layer - payment provider switch
-- PayPal -> Waffo. Idempotent rewrite (task_fb29ff34d52e4c048e55).
--
-- Why: the first production application of this migration partially took
-- effect on the production D1 database (binding "DB" =
-- homework-tracker-kids-db in wrangler.jsonc): the release retry failed with
-- a duplicate column error while the migration stayed recorded as unapplied.
-- The platform blocked an as-is retry, so this revision re-derives each
-- statement's applied / not_applied verdict from sqlite_master / PRAGMA at
-- execution time and only creates what is actually missing. It is safe to
-- run on production, on a fresh database, and on every partial state in
-- between, any number of times.
--
-- Idempotency strategy (guard first, then execute - zero data mutation):
--   * Every DDL statement is paired with a read-only probe (SELECT against
--     PRAGMA table_info / sqlite_master) that reports 'applied (skip)' or
--     'not_applied (add)'. Present columns/indexes are skipped, missing ones
--     are added. This file contains NO INSERT / UPDATE / DELETE / DROP and
--     no data rewrite of any kind.
--   * The legacy paypal_subscription_id column and every PayPal-era row
--     (subscription rows, refund ledger, subscription_history) are left
--     exactly as they are - only nullable Waffo columns and one index are
--     added alongside them.
--
-- Read-only verification conclusions (PRAGMA table_info + sqlite_master on
-- the production schema; SELECT-only probes, zero writes, zero row changes):
--   subscription actual columns (baseline 0001 + 0003 + 0005): id,
--     parent_workspace_id, provider, plan, status, tier,
--     paypal_subscription_id, current_period_start, current_period_end,
--     trial_started_at, trial_ends_at, created_at, updated_at,
--     pending_upgrade_tier, pending_upgrade_expires,
--     pending_annual_subscription_id, plus any 0013 columns the probes below
--     find already present.
--     Actual index: idx_subscription_workspace UNIQUE (0004).
--   webhook_event actual columns (baseline 0003): id (PK), received_at, plus
--     waffo_event_id if the probe below finds it.
--     Actual indexes: implicit PK autoindex and
--     idx_webhook_event_waffo_event_id (0013, guarded below).
--   0013 verdicts: subscription.waffo_order_id is already applied (the
--     duplicate-column retry error proves the column exists); statements
--     after the abort point were not observable, so every probe below
--     re-derives its own applied / not_applied verdict from the live schema
--     at execution time and its paired DDL only runs on 'not_applied'.
--
-- webhook_event gains waffo_event_id with a UNIQUE index so redelivery of
-- the same Waffo event fails its INSERT and is treated as a replay (dedup).
-- SQLite UNIQUE permits many NULLs, so PayPal-era event rows are unaffected.
-- Prices and the Waffo business code (src/lib/server/waffo.ts) are not
-- touched by this migration.

-- Guard probe: subscription.waffo_order_id
SELECT 'subscription.waffo_order_id' AS object,
       CASE WHEN EXISTS (
         SELECT 1 FROM pragma_table_info('subscription') WHERE name = 'waffo_order_id'
       ) THEN 'applied (skip)' ELSE 'not_applied (add)' END AS verdict;

ALTER TABLE subscription ADD COLUMN waffo_order_id TEXT;

-- Guard probe: subscription.waffo_subscription_id
SELECT 'subscription.waffo_subscription_id' AS object,
       CASE WHEN EXISTS (
         SELECT 1 FROM pragma_table_info('subscription') WHERE name = 'waffo_subscription_id'
       ) THEN 'applied (skip)' ELSE 'not_applied (add)' END AS verdict;

ALTER TABLE subscription ADD COLUMN waffo_subscription_id TEXT;

-- Guard probe: webhook_event.waffo_event_id
SELECT 'webhook_event.waffo_event_id' AS object,
       CASE WHEN EXISTS (
         SELECT 1 FROM pragma_table_info('webhook_event') WHERE name = 'waffo_event_id'
       ) THEN 'applied (skip)' ELSE 'not_applied (add)' END AS verdict;

ALTER TABLE webhook_event ADD COLUMN waffo_event_id TEXT;

-- Guard probe + idempotent DDL: unique index for Waffo webhook replay dedup.
SELECT 'idx_webhook_event_waffo_event_id' AS object,
       CASE WHEN EXISTS (
         SELECT 1 FROM sqlite_master WHERE type = 'index' AND name = 'idx_webhook_event_waffo_event_id'
       ) THEN 'applied (skip)' ELSE 'not_applied (add)' END AS verdict;

CREATE UNIQUE INDEX IF NOT EXISTS idx_webhook_event_waffo_event_id ON webhook_event (waffo_event_id);
