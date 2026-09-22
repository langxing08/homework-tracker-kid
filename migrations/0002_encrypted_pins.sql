-- Migration 0002 (clean rewrite): per-child encrypted PIN (owner decision:
-- symmetric encryption with SESSION_SECRET so parents can view PINs in
-- Settings) + encrypted workspace access token for the child entry link,
-- keeping the existing hash columns for lookup/verification.

ALTER TABLE parent_workspace ADD COLUMN child_access_token_encrypted TEXT;

ALTER TABLE child RENAME COLUMN pin_hash TO pin_encrypted;

CREATE INDEX IF NOT EXISTS idx_workspace_access_token
  ON parent_workspace(child_access_token_hash);
