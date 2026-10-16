import { describe, it, expect, vi } from 'vitest';
import { processWebhook, type WebhookEvent } from './subscription';

process.env.PAYPAL_LIVE_PLAN_BASIC_MONTHLY = 'P-BASIC-M';
process.env.PAYPAL_LIVE_PLAN_BASIC_ANNUAL = 'P-BASIC-A';
process.env.PAYPAL_LIVE_PLAN_PLUS_MONTHLY = 'P-PLUS-M';
process.env.PAYPAL_LIVE_PLAN_PLUS_ANNUAL = 'P-PLUS-A';

/**
 * Resubscribe state machine (owner decision 2026-09-25):
 *   POST /resubscribe (capd row) -> pending pointer to future-start sub, $0 approval
 *   ACTIVATED(new)   -> keep entitlements/period as-is, history note only
 *   RENEWED(new)     -> flip row to new sub (plan from webhook), clear pending
 *   EXPIRED(old)     -> ignored while pending exists (old sub already cancelled)
 */

const OLD = 'I-OLD-MONTHLY';
const NEW = 'I-NEW-RESUB';
const WS = 'ws-resub';

interface Row {
  paypal_subscription_id: string | null;
  plan: string;
  tier: string;
  status: string;
  pending_annual_subscription_id: string | null;
}

function fakeDb(subToWs: Record<string, string>, row?: Row) {
  const writes: { sql: string; params?: unknown[] }[] = [];
  const seen = new Set<string>();
  let current: Row = row
    ? { ...row }
    : { paypal_subscription_id: OLD, plan: 'monthly', tier: 'basic', status: 'cancel_at_period_end', pending_annual_subscription_id: NEW };
  const mk = (sql: string, params: unknown[] = []) => ({
    first: async () => {
      if (/SELECT parent_workspace_id FROM subscription WHERE paypal_subscription_id/i.test(sql)) {
        const ws = subToWs[params[0] as string];
        return ws ? { parent_workspace_id: ws } : null;
      }
      if (/SELECT .* FROM subscription WHERE parent_workspace_id/i.test(sql)) {
        return { pending_annual_subscription_id: current.pending_annual_subscription_id, paypal_subscription_id: current.paypal_subscription_id, plan: current.plan, tier: current.tier, status: current.status, id: 'row-1', current_period_end: '2026-10-24T10:00:00Z' };
      }
      return null;
    },
    all: async () => ({ results: [] }),
    run: async () => {
      if (/INSERT INTO webhook_event/i.test(sql)) {
        if (seen.has(params[0] as string)) throw new Error('UNIQUE');
        seen.add(params[0] as string);
      }
      writes.push({ sql, params });
      if (/SET paypal_subscription_id=\?2, plan=\?7/i.test(sql)) {
        current = { ...current, paypal_subscription_id: params[1] as string, plan: params[6] as string, tier: params[2] as string, status: 'active', pending_annual_subscription_id: null };
      }
      return {};
    },
    bind: function (...params: unknown[]) { return mk(sql, params); },
  });
  return {
    prepare: (sql: string) => mk(sql),
    writes,
    get current() { return current; },
  };
}

const ev = (id: string, type: string, resource: object): WebhookEvent =>
  ({ id, event_type: type, resource: { ...resource } }) as WebhookEvent;

describe('resubscribe flow', () => {
  it('ACTIVATED of pending resub keeps entitlements, writes history, cancels nothing', async () => {
    const db = fakeDb({ [NEW]: WS });
    const out = await processWebhook(db as never, ev('WH-R1', 'BILLING.SUBSCRIPTION.ACTIVATED', {
      id: NEW, custom_id: WS, plan_id: 'P-BASIC-M',
      billing_info: { next_billing_time: '2026-11-23T10:00:00Z' },
    }));
    expect(out).toBe(`resub_pending new=${NEW}`);
    // no PayPal cancel call attempted (old sub is already cancelled at PayPal)
    expect(db.writes.some((w) => /cancelSubscription|CANCEL/i.test(w.sql))).toBe(false);
    // no row mutation (keep capd until first charge)
    expect(db.current.status).toBe('cancel_at_period_end');
    // history note recorded
    expect(db.writes.some((w) => /subscription_history/.test(w.sql) && /Automatic payments back on/.test(String(w.params?.[7] ?? '')))).toBe(true);
  });

  it('RENEWED of pending resub flips row to the new subscription (plan from webhook)', async () => {
    const db = fakeDb({ [NEW]: WS });
    await processWebhook(db as never, ev('WH-R2', 'BILLING.SUBSCRIPTION.RENEWED', {
      id: NEW, plan_id: 'P-BASIC-M',
      billing_info: { last_payment: { time: '2026-10-24T10:00:00Z' }, next_billing_time: '2026-11-23T10:00:00Z' },
    }));
    expect(db.current.paypal_subscription_id).toBe(NEW);
    expect(db.current.plan).toBe('monthly');
    expect(db.current.tier).toBe('basic');
    expect(db.current.status).toBe('active');
    expect(db.current.pending_annual_subscription_id).toBeNull();
  });

  it('EXPIRED of the OLD sub is ignored while pending exists (no downgrade)', async () => {
    const db = fakeDb({ [OLD]: WS });
    const out = await processWebhook(db as never, ev('WH-R3', 'BILLING.SUBSCRIPTION.EXPIRED', { id: OLD }));
    expect(out).toBe('expired_switch_old_ignored');
    expect(db.current.status).toBe('cancel_at_period_end');
    expect(db.writes.some((w) => /SET status='expired'/i.test(w.sql))).toBe(false);
  });

  it('duplicate event id is a no-op (idempotency)', async () => {
    const db = fakeDb({ [NEW]: WS });
    const e = ev('WH-R4', 'BILLING.SUBSCRIPTION.ACTIVATED', { id: NEW, custom_id: WS, plan_id: 'P-BASIC-M' });
    expect(await processWebhook(db as never, e)).toContain('resub_pending');
    expect(await processWebhook(db as never, e)).toBe('duplicate');
  });
});

describe('fresh annual purchase after refund/expiry (P1 regression, 2026-09-28)', () => {
  // state left by refund: status='expired', plan='monthly' residue, no pending pointer.
  // A brand-new annual ACTIVATED must NOT be misread as a cycle switch — it must
  // activate immediately (money already charged at approval).
  const EXPIRED_ROW: Row = {
    paypal_subscription_id: OLD, plan: 'monthly', tier: 'basic',
    status: 'expired', pending_annual_subscription_id: null,
  };
  const NEWANNUAL = 'I-NEW-ANNUAL-99';

  it('ACTIVATED of fresh annual on expired row activates immediately (no switch_pending parking)', async () => {
    const db = fakeDb({ [NEWANNUAL]: 'ws-fresh' }, EXPIRED_ROW);
    const out = await processWebhook(db as never, ev('WH-F1', 'BILLING.SUBSCRIPTION.ACTIVATED', {
      id: NEWANNUAL, custom_id: 'ws-fresh', plan_id: 'P-BASIC-A',
      billing_info: { next_billing_time: '2027-09-28T10:00:00Z' },
      start_time: '2026-09-28T10:00:00Z',
    }));
    // must be the normal activation path, not switch_pending
    expect(out).toContain('activated');
    expect(out).not.toContain('switch_pending');
    // the row was rewritten as the new active annual subscription (INSERT ... ON CONFLICT upsert)
    expect(db.writes.some((w) => /INSERT INTO subscription/i.test(w.sql) && /ON CONFLICT\(parent_workspace_id\)/i.test(w.sql))).toBe(true);
    // no attempt to cancel the (long dead) old subscription
    expect(db.writes.some((w) => /cancelSubscription/i.test(w.sql))).toBe(false);
  });

  it('sanity: active monthly row still takes the switch path (guard not over-broad)', async () => {
    const db = fakeDb({ [NEWANNUAL]: 'ws-switch' }, {
      paypal_subscription_id: OLD, plan: 'monthly', tier: 'basic',
      status: 'active', pending_annual_subscription_id: null,
    });
    const out = await processWebhook(db as never, ev('WH-F2', 'BILLING.SUBSCRIPTION.ACTIVATED', {
      id: NEWANNUAL, custom_id: 'ws-switch', plan_id: 'P-BASIC-A',
      billing_info: { next_billing_time: '2026-10-24T10:00:00Z' },
    }));
    expect(out).toContain('switch_pending');
  });
});
