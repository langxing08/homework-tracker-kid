-- Migration 0009: refund ledger (design/08 §4, owner finalized 2026-09-24).
-- One refund per workspace per lifetime, first payment only (renewals excluded).
CREATE TABLE IF NOT EXISTS refund (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL UNIQUE,          -- one per lifetime (UNIQUE enforces it)
  paypal_subscription_id TEXT NOT NULL,
  sale_id TEXT NOT NULL,                       -- the refunded first charge
  paid_amount TEXT NOT NULL,                   -- actual paid, from PayPal
  fee_amount TEXT NOT NULL DEFAULT '0',        -- real fee read from sale details
  days_used INTEGER NOT NULL,                  -- whole days at refund time
  daily_rate TEXT NOT NULL,                    -- paid / period days
  period_days INTEGER NOT NULL,
  refund_amount TEXT NOT NULL,                 -- paid - fee - days*rate
  status TEXT NOT NULL CHECK (status IN ('pending','completed','failed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_refund_ws ON refund(workspace_id);
