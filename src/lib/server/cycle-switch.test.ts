import { describe, it, expect, vi } from 'vitest';
import { processWebhook, type WebhookEvent } from './subscription';

process.env.PAYPAL_LIVE_PLAN_BASIC_MONTHLY = 'P-BASIC-M';
process.env.PAYPAL_LIVE_PLAN_BASIC_ANNUAL = 'P-BASIC-A';
process.env.PAYPAL_LIVE_PLAN_PLUS_MONTHLY = 'P-PLUS-M';
process.env.PAYPAL_LIVE_PLAN_PLUS_ANNUAL = 'P-PLUS-A';

/**
 * Cycle-switch state machine (design/14): monthly sub + pending annual id.
 * ACTIVATED(new annual) -> cancel old monthly, keep old tier/period.
 * RENEWED(new annual)   -> flip to annual tier/plan, clear pending.
 * CANCELLED(old)        -> mark capd but keep entitlements (pending exists).
 * EXPIRED(old)          -> ignored while pending exists.
 */

const OLD = 'I-OLD-MONTHLY';
const NEW = 'I-NEW-ANNUAL';
const WS = 'ws-switch';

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
    : { paypal_subscription_id: OLD, plan: 'monthly', tier: 'basic', status: 'active', pending_annual_subscription_id: NEW };
  const mk = (sql: string, params: unknown[] = []) => ({
    first: async () => {
      if (/SELECT parent_workspace_id FROM subscription WHERE paypal_subscription_id/i.test(sql)) {
        const ws = subToWs[params[0] as string];
        return ws ? { parent_workspace_id: ws } : null;
      }
      if (/SELECT .* FROM subscription WHERE parent_workspace_id/i.test(sql)) {
        return { pending_annual_subscription_id: current.pending_annual_subscription_id, paypal_subscription_id: current.paypal_subscription_id, plan: current.plan, tier: current.tier, status: current.status, id: 'row-1', current_period_end: '2026-10-15T00:00:00Z' };
      }
      return null;
    },
    all: async () => {
      if (/SELECT .* FROM subscription WHERE parent_workspace_id/i.test(sql)) {
        return { results: [{ pending_annual_subscription_id: current.pending_annual_subscription_id, paypal_subscription_id: current.paypal_subscription_id, plan: current.plan, tier: current.tier, status: current.status, id: 'row-1', current_period_end: '2026-10-15T00:00:00Z' }] };
      }
      return { results: [] };
    },
    run: async () => {
      if (/INSERT INTO webhook_event/i.test(sql)) {
        if (seen.has(params[0] as string)) throw new Error('UNIQUE');
        seen.add(params[0] as string);
      }
      writes.push({ sql, params });
      // naive apply for assertions
      if (/SET paypal_subscription_id=\?2, plan=\?7/i.test(sql)) {
        current = { ...current, paypal_subscription_id: params[1] as string, plan: params[6] as string, tier: params[2] as string, pending_annual_subscription_id: null, status: 'active' };
      } else if (/SET status='cancel_at_period_end'/i.test(sql)) {
        current = { ...current, status: 'cancel_at_period_end' };
      } else if (/SET tier='plus'/i.test(sql)) {
        current = { ...current, tier: 'plus' };
      } else if (/SET pending_annual_subscription_id=NULL/i.test(sql)) {
        current = { ...current, pending_annual_subscription_id: null };
      }
      return { success: true };
    },
  });
  return {
    writes,
    row: () => current,
    prepare: (sql: string) => ({
      bind: (...params: unknown[]) => mk(sql, params),
      first: async () => (await mk(sql, []).first()),
      all: async () => (await mk(sql, []).all()),
      run: async () => (await mk(sql, []).run()),
    }),
  } as any;
}

// stub the paypal client's cancelSubscription (dynamic import in handler)
vi.mock('./paypal', async (importOriginal) => {
  const orig = await importOriginal<typeof import('./paypal')>();
  return { ...orig, cancelSubscription: vi.fn(async () => ({ ok: true, status: 204 })) };
});

describe('cycle-switch webhooks', () => {
  it('ACTIVATED of the new annual cancels old monthly and records pending (no tier change for same-tier switch)', async () => {
    const db = fakeDb({ [NEW]: WS });
    const ev = {
      id: 'WH-SW1', event_type: 'BILLING.SUBSCRIPTION.ACTIVATED',
      resource: { id: NEW, custom_id: WS, plan_id: 'P-BASIC-A', start_time: '2026-10-15T00:00:00Z' },
    } as WebhookEvent;
    const out = await processWebhook(db, ev);
    expect(out).toMatch(/switch_pending cancel_old=ok/);
    // old row preserved: still monthly/basic with pending id set
    expect(db.row().plan).toBe('monthly');
    expect(db.row().tier).toBe('basic');
    expect(db.row().paypal_subscription_id).toBe(OLD);
    expect(db.row().pending_annual_subscription_id).toBe(NEW);
  });

  it('RENEWED of the pending annual flips to annual + clears pending (money-first)', async () => {
    const db = fakeDb({ [NEW]: WS });
    const ev = {
      id: 'WH-SW2', event_type: 'BILLING.SUBSCRIPTION.RENEWED',
      resource: { id: NEW, plan_id: 'P-PLUS-A', billing_info: { next_billing_time: '2027-10-15T00:00:00Z', last_payment: { time: '2026-10-15T00:10:00Z' } } },
    } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('switch_completed');
    expect(db.row().plan).toBe('annual');
    expect(db.row().tier).toBe('plus');
    expect(db.row().paypal_subscription_id).toBe(NEW);
    expect(db.row().pending_annual_subscription_id).toBeNull();
  });

  it('CANCELLED of the old monthly during a switch keeps entitlements', async () => {
    const db = fakeDb({ [OLD]: WS });
    const ev = {
      id: 'WH-SW3', event_type: 'BILLING.SUBSCRIPTION.CANCELLED',
      resource: { id: OLD },
    } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('cancelled_switch_old');
    expect(db.row().status).toBe('cancel_at_period_end');
    expect(db.row().pending_annual_subscription_id).toBe(NEW);
  });

  it('EXPIRED of the old monthly during a switch is ignored (annual takes over)', async () => {
    const db = fakeDb({ [OLD]: WS });
    const ev = {
      id: 'WH-SW4', event_type: 'BILLING.SUBSCRIPTION.EXPIRED',
      resource: { id: OLD },
    } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('expired_switch_old_ignored');
    expect(db.row().status).toBe('active');
  });

  it('ACTIVATED of a plus-annual switch from basic-monthly grants plus tier immediately (rest of month free)', async () => {
    const db = fakeDb({ [NEW]: WS });
    const ev = {
      id: 'WH-SW6', event_type: 'BILLING.SUBSCRIPTION.ACTIVATED',
      resource: { id: NEW, custom_id: WS, plan_id: 'P-PLUS-A', start_time: '2026-10-15T00:00:00Z' },
    } as WebhookEvent;
    const out = await processWebhook(db, ev);
    expect(out).toMatch(/tier_up=now/);
    expect(db.row().tier).toBe('plus');          // plus effective immediately
    expect(db.row().plan).toBe('monthly');        // billing still flips on first charge
    expect(db.row().paypal_subscription_id).toBe(OLD);
    expect(db.row().pending_annual_subscription_id).toBe(NEW);
  });

  it('ACTIVATED of a one-period purchase marks cancel_at_period_end', async () => {
    const db = fakeDb({});
    // simulate the checkout-time intent row
    const origPrepare = db.prepare.bind(db);
    db.prepare = (sql: string) => {
      const stmt = origPrepare(sql);
      if (/FROM one_period_purchase/i.test(sql)) {
        return { bind: () => ({ first: async () => ({ x: 1 }) }), first: async () => ({ x: 1 }), all: async () => ({ results: [] }), run: async () => ({ success: true }) };
      }
      return stmt;
    };
    const ev = {
      id: 'WH-OP1', event_type: 'BILLING.SUBSCRIPTION.ACTIVATED',
      resource: { id: 'I-ONE-PERIOD', custom_id: WS, plan_id: 'P-BASIC-M', start_time: '2026-09-24T00:00:00Z' },
    } as WebhookEvent;
    const out = await processWebhook(db, ev);
    expect(out).toMatch(/one_period/);
    expect(db.row().status).toBe('cancel_at_period_end');
  });

  it('unrelated ACTIVATED (fresh subscribe, no old row) still does the normal upsert', async () => {
    const db = fakeDb({});
    const ev = {
      id: 'WH-SW5', event_type: 'BILLING.SUBSCRIPTION.ACTIVATED',
      resource: { id: 'I-BRAND-NEW', custom_id: WS, plan_id: 'P-BASIC-M', start_time: '2026-09-23T00:00:00Z' },
    } as WebhookEvent;
    const out = await processWebhook(db, ev);
    expect(out).toMatch(/activated tier=basic/);
    const upsert = db.writes.find((w: { sql: string }) => /ON CONFLICT\(parent_workspace_id\)/i.test(w.sql));
    expect(upsert).toBeTruthy();
  });
});
