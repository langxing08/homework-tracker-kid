-- Migration 0001: initial schema for homework-tracker-for-kids
-- Per PRD section 8 + handoff deviations #5 (duration_minutes/source_type kept
-- as columns but not collected by frontend) and #7 (per-child pin_hash).

CREATE TABLE IF NOT EXISTS parent_account (
  id TEXT PRIMARY KEY,
  google_subject TEXT NOT NULL UNIQUE,
  email TEXT,
  display_name TEXT,
  created_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS parent_workspace (
  id TEXT PRIMARY KEY,
  parent_id TEXT NOT NULL REFERENCES parent_account(id),
  timezone TEXT NOT NULL DEFAULT 'America/Los_Angeles',
  child_access_token_hash TEXT NOT NULL,
  child_pin_hash TEXT, -- legacy workspace-level pin (deviation #7 moves to per-child); kept nullable
  pin_failed_attempts INTEGER NOT NULL DEFAULT 0,
  pin_locked_until TEXT,
  auto_copy_enabled INTEGER NOT NULL DEFAULT 0,
  trial_started_at TEXT NOT NULL,
  trial_ends_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  deleted_at TEXT,
  UNIQUE(parent_id)
);

CREATE INDEX IF NOT EXISTS idx_workspace_parent ON parent_workspace(parent_id);

CREATE TABLE IF NOT EXISTS child (
  id TEXT PRIMARY KEY,
  parent_workspace_id TEXT NOT NULL REFERENCES parent_workspace(id),
  nickname TEXT NOT NULL,
  avatar_emoji TEXT NOT NULL,
  pin_hash TEXT NOT NULL, -- per-child PIN (handoff deviation #7)
  pin_failed_attempts INTEGER NOT NULL DEFAULT 0,
  pin_locked_until TEXT,
  created_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_child_workspace ON child(parent_workspace_id);

CREATE TABLE IF NOT EXISTS task (
  id TEXT PRIMARY KEY,
  parent_workspace_id TEXT NOT NULL REFERENCES parent_workspace(id),
  child_id TEXT NOT NULL REFERENCES child(id),
  type TEXT NOT NULL CHECK (type IN ('homework', 'class')),
  source_type TEXT CHECK (source_type IN ('school_homework', 'parent_learning')), -- retained, not collected (deviation #5)
  subject TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  duration_minutes INTEGER, -- retained, not collected (deviation #5)
  task_date TEXT NOT NULL, -- date in workspace timezone
  task_time TEXT,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'medium', 'high')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'overdue')),
  completed_at TEXT,
  completed_on_local_date TEXT,
  was_overdue INTEGER NOT NULL DEFAULT 0,
  copied_from_task_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_task_workspace_date ON task(parent_workspace_id, task_date);
CREATE INDEX IF NOT EXISTS idx_task_child_date ON task(child_id, task_date);
-- dedupe key for weekly copy (PRD 6.3)
CREATE UNIQUE INDEX IF NOT EXISTS uq_task_copy_dedupe
  ON task(child_id, subject, title, task_date);

CREATE TABLE IF NOT EXISTS point_ledger (
  id TEXT PRIMARY KEY,
  parent_workspace_id TEXT NOT NULL REFERENCES parent_workspace(id),
  child_id TEXT NOT NULL REFERENCES child(id),
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('task_completed', 'star_given', 'three_day_streak', 'weekly_full_attendance', 'parent_redemption')),
  source_task_id TEXT,
  source_week_start TEXT,
  note TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ledger_child ON point_ledger(child_id, created_at);
-- system reward idempotency (PRD 7.1)
CREATE UNIQUE INDEX IF NOT EXISTS uq_ledger_reward_dedupe
  ON point_ledger(child_id, source_week_start, reason)
  WHERE reason IN ('three_day_streak', 'weekly_full_attendance');
-- task completion idempotency
CREATE UNIQUE INDEX IF NOT EXISTS uq_ledger_task_dedupe
  ON point_ledger(source_task_id)
  WHERE reason = 'task_completed';

CREATE TABLE IF NOT EXISTS star_record (
  id TEXT PRIMARY KEY,
  parent_workspace_id TEXT NOT NULL REFERENCES parent_workspace(id),
  child_id TEXT NOT NULL REFERENCES child(id),
  star_local_date TEXT NOT NULL,
  point_ledger_id TEXT NOT NULL REFERENCES point_ledger(id),
  created_at TEXT NOT NULL,
  UNIQUE(child_id, star_local_date) -- one star per child per day (PRD 7.2)
);

CREATE TABLE IF NOT EXISTS subscription (
  id TEXT PRIMARY KEY,
  parent_workspace_id TEXT NOT NULL REFERENCES parent_workspace(id),
  provider TEXT NOT NULL DEFAULT 'paypal',
  plan TEXT CHECK (plan IN ('monthly', 'annual')),
  status TEXT NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'cancel_at_period_end', 'past_due', 'expired')),
  tier TEXT NOT NULL DEFAULT 'basic' CHECK (tier IN ('basic', 'plus')),
  paypal_subscription_id TEXT,
  current_period_start TEXT,
  current_period_end TEXT,
  trial_started_at TEXT NOT NULL,
  trial_ends_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS child_session (
  id TEXT PRIMARY KEY,
  parent_workspace_id TEXT NOT NULL REFERENCES parent_workspace(id),
  selected_child_id TEXT NOT NULL REFERENCES child(id),
  session_token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT,
  revoked_at TEXT
);

CREATE TABLE IF NOT EXISTS parent_session (
  id TEXT PRIMARY KEY,
  parent_account_id TEXT NOT NULL REFERENCES parent_account(id),
  session_token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_parent_session_account ON parent_session(parent_account_id);

CREATE TABLE IF NOT EXISTS reminder (
  id TEXT PRIMARY KEY,
  parent_workspace_id TEXT NOT NULL REFERENCES parent_workspace(id),
  child_id TEXT NOT NULL REFERENCES child(id),
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  acked_at TEXT,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reminder_child_pending ON reminder(child_id, acked_at);
