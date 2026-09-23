-- Migration 0005: billing-cycle switch (monthly -> annual) support.
-- pending_annual_subscription_id: id of the new annual sub created with a future
-- start_time (= current monthly period end). ACTIVATED webhook will cancel the
-- old monthly sub; first charge on the start date confirms the switch (RENEWED).

ALTER TABLE subscription ADD COLUMN pending_annual_subscription_id TEXT;
