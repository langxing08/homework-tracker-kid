-- Migration 0006: persistent cron run log (auditability for money-related crons).
CREATE TABLE IF NOT EXISTS cron_run (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job TEXT NOT NULL,              -- 'copy-week' | 'switch-reconcile'
  ran_at TEXT NOT NULL,
  outcome TEXT NOT NULL,          -- JSON result or error text
  duration_ms INTEGER
);
CREATE INDEX IF NOT EXISTS idx_cron_run_job_time ON cron_run(job, ran_at);
