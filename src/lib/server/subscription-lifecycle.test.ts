import { describe, it, expect } from 'vitest';
import { processWebhook, type WebhookEvent } from './subscription';

// planKeyOfId maps env plan ids -> keys; provide deterministic test ids
process.env.PAYPAL_LIVE_PLAN_BASIC_MONTHLY = 'P-BASIC-M';
process.env.PAYPAL_LIVE_PLAN_BASIC_ANNUAL = 'P-BASIC-A';
process.env.PAYPAL_LIVE_PLAN_PLUS_MONTHLY = 'P-PLUS-M';
process.env.PAYPAL_LIVE_PLAN_PLUS_ANNUAL = 'P-PLUS-A';

/**
 * Webhook state-machine cases for RENEWED / UPDATED / CANCELLED / EXPIRED / PAYMENT.FAILED.
 * D1 stub: resolves workspace by subscription id (workspaceBySubscription path) and records writes.
 */
function fakeDb(subToWs: Record<string, string> = {}, existingEvents: string[] = []) {
  const seen = new Set(existingEvents);
  const writes: { sql: string; params?: unknown[] }[] = [];
  const mk = (sql: string, params: unknown[] = []) => ({
    first: async () => {
      const m = /SELECT parent_workspace_id FROM subscription WHERE paypal_subscription_id/i.exec(sql);
      if (m) {
        const ws = subToWs[params[0] as string];
        return ws ? { parent_workspace_id: ws } : null;
      }
      return null;
    },
    run: async () => {
      if (/INSERT INTO webhook_event/i.test(sql)) {
        if (seen.has(params[0] as string)) throw new Error('UNIQUE constraint failed');
        seen.add(params[0] as string);
      }
      writes.push({ sql, params });
      return { success: true };
    },
  });
  return {
    writes,
    prepare: (sql: string) => ({
      bind: (...params: unknown[]) => mk(sql, params),
      first: async () => (await mk(sql, []).first()),
      run: async () => (await mk(sql, []).run()),
    }),
  } as any;
}

const WS = 'ws-state-1';
const SUB = 'I-STATE-1';

describe('processWebhook lifecycle states', () => {
  it('RENEWED extends period and keeps active', async () => {
    const db = fakeDb({ [SUB]: WS });
    const ev = {
      id: 'WH-R1', event_type: 'BILLING.SUBSCRIPTION.RENEWED',
      resource: { id: SUB, billing_info: { next_billing_time: '2026-11-01T00:00:00Z', last_payment: { time: '2026-10-01T00:00:00Z' } } },
    } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('renewed');
    const w = db.writes.find((x: { sql: string }) => /SET status='active'/i.test(x.sql));
    expect(w?.params?.slice(1)).toEqual(['2026-10-01T00:00:00Z', '2026-11-01T00:00:00Z', expect.any(String)]);
  });

  it('UPDATED (upgrade confirm) sets tier plus + clears pending_upgrade', async () => {
    const db = fakeDb({ [SUB]: WS });
    const ev = {
      id: 'WH-U1', event_type: 'BILLING.SUBSCRIPTION.UPDATED',
      resource: { id: SUB, plan_id: 'P-PLUS-M', billing_info: { next_billing_time: '2026-10-23T00:00:00Z' } },
    } as WebhookEvent;
    const r = await processWebhook(db, ev);
    expect(r).toBe('updated tier=plus');
    const w = db.writes.find((x: { sql: string }) => /SET tier=\?2, plan=\?3/i.test(x.sql));
    expect(w?.params?.[1]).toBe('plus');
    expect(w?.sql).toMatch(/pending_upgrade_tier=NULL/);
  });

  it('UPDATED with unknown plan_id returns unknown_plan', async () => {
    const db = fakeDb({ [SUB]: WS });
    const ev = { id: 'WH-U2', event_type: 'BILLING.SUBSCRIPTION.UPDATED', resource: { id: SUB, plan_id: 'P-NOPE' } } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('unknown_plan');
  });

  it('CANCELLED marks cancel_at_period_end and clears pending upgrade', async () => {
    const db = fakeDb({ [SUB]: WS });
    const ev = { id: 'WH-C1', event_type: 'BILLING.SUBSCRIPTION.CANCELLED', resource: { id: SUB } } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('cancelled');
    const w = db.writes.find((x: { sql: string }) => /SET status='cancel_at_period_end'/i.test(x.sql));
    expect(w?.params?.[0]).toBe(WS);
    expect(w?.sql).toMatch(/pending_upgrade_tier=NULL/);
  });

  it('EXPIRED sets expired status (tier loss at period end)', async () => {
    const db = fakeDb({ [SUB]: WS });
    const ev = { id: 'WH-E1', event_type: 'BILLING.SUBSCRIPTION.EXPIRED', resource: { id: SUB } } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('expired');
    const w = db.writes.find((x: { sql: string }) => /SET status='expired'/i.test(x.sql));
    expect(w?.params?.[0]).toBe(WS);
  });

  it('PAYMENT.FAILED does not change tier or status (observation only)', async () => {
    const db = fakeDb({ [SUB]: WS });
    const ev = { id: 'WH-F1', event_type: 'BILLING.SUBSCRIPTION.PAYMENT.FAILED', resource: { id: SUB } } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('payment_failed');
    const w = db.writes.find((x: { sql: string }) => /UPDATE subscription SET/i.test(x.sql));
    expect(w?.sql).not.toMatch(/SET tier=/i);
    expect(w?.sql).not.toMatch(/status=/i);
  });

  it('REFUNDED is observed without tier change (manual handling by design)', async () => {
    const db = fakeDb();
    const ev = { id: 'WH-RF1', event_type: 'PAYMENT.SALE.REFUNDED', resource: { id: '9UG96174FN137594C' } } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('refund_observed');
    expect(db.writes.some((w: { sql: string }) => /UPDATE subscription/i.test(w.sql))).toBe(false);
  });

  it('CHECKOUT.ORDER.APPROVED without order id returns no_order', async () => {
    const db = fakeDb();
    const ev = { id: 'WH-O1', event_type: 'CHECKOUT.ORDER.APPROVED', resource: {} } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('no_order');
  });
});
