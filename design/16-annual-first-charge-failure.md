# Annual first-charge failure — state machine walkthrough (2026-09-24)

Verifies design/14 cycle-switch against the "money真空" risk: old monthly cancelled,
annual's first charge on start date fails. Every path below is code-verified
(`src/lib/server/subscription.ts`, `src/app/api/internal/switch-reconcile/route.ts`).

## Timeline of a switch (basic-monthly → X-annual)
1. `POST /api/subscription/switch` → creates annual with `start_time = period_end`,
   stores `pending_annual_subscription_id`. No charge today.
2. Approval → `BILLING.SUBSCRIPTION.ACTIVATED` for the annual:
   cancels old monthly at PayPal, records pending. tier-up (→plus) applies NOW.
3. On start date PayPal charges the annual → `BILLING.SUBSCRIPTION.RENEWED`
   (first charge of a deferred sub arrives as RENEWED, verified sandbox 9/23):
   flips `paypal_subscription_id`, `plan='annual'`, clears pending.

## Failure mode: first charge fails on start date
Events PayPal emits: `BILLING.SUBSCRIPTION.PAYMENT.FAILED` (per retry) → after
max retries `BILLING.SUBSCRIPTION.SUSPENDED` → `BILLING.SUBSCRIPTION.EXPIRED`.

| Step | Handler behavior | User state |
|---|---|---|
| PAYMENT.FAILED (annual = pending sub) | touch updated_at only | unchanged (old monthly still paid until period_end) |
| old monthly period ends → EXPIRED (old sub id) | `pending != subId` → `expired_switch_old_ignored` — entitlements kept, waiting for annual | keep tier until period_end, then… see below |
| SUSPENDED (annual) | no case — falls to default `ignored` | unchanged |
| daily switch-reconcile, past period_end + 24h | queries annual live status: not ACTIVE → **clears pending pointer** → workspace lands on normal expired/read-only path; also re-cancels old monthly if still live (double-charge guard) | read-only + Upgrade CTA (owner monetization principle) |

Gap analysis:
- Window between period_end and reconcile (+24h) — up to ~1 day of retained
  entitlement after period end. Accepted: generous to user, no revenue loss.
- SUSPENDED not handled directly: covered by reconcile (status != ACTIVE → clear).
  No action needed unless we want instant demotion (not desired — retries may succeed).
- If annual's RENEWED webhook is merely missed but charge succeeded:
  reconcile heals from PayPal ground truth (status ACTIVE → flip to annual).

Conclusion: no entitlement vacuum beyond +24h, no double charge, no stuck state.
The user can re-subscribe via normal checkout once pending is cleared.

## Verified events this path relies on
- APPROVAL_PENDING cancel → 404 (never cancel before activation) — sandbox 9/24
- deferred-start annual charges via RENEWED — sandbox 9/23
- CANCELLED(old, during pending) → `cancelled_switch_old`, keeps entitlements — E2E 9/24
