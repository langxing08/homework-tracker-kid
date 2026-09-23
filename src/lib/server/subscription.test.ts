import { describe, it, expect } from 'vitest';
import { processWebhook, annualTopUp, type WebhookEvent } from './subscription';

/**
 * Minimal D1 stub: emulates webhook_event PK conflict + records writes.
 */
function fakeDb(existingEvents: string[] = []) {
  const seen = new Set(existingEvents);
  const writes: { sql: string; params?: unknown[] }[] = [];
  const mk = (sql: string, params: unknown[] = []) => ({
    first: async () => null,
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
      first: async () => null,
      run: async () => (await mk(sql, []).run()),
    }),
  } as any;
}

const WS = 'ws-1234';
const sub = { id: 'I-TEST1', plan_id: 'P-BASIC-M', status: 'ACTIVE', custom_id: WS };

describe('processWebhook state machine', () => {
  it('ACTIVATED upserts subscription and records event id', async () => {
    const db = fakeDb();
    const ev = { id: 'WH-1', event_type: 'BILLING.SUBSCRIPTION.ACTIVATED', resource: sub } as WebhookEvent;
    const r = await processWebhook(db, ev);
    expect(r).toContain('activated');
    expect(db.writes.some((w: { sql: string }) => /INSERT INTO subscription/i.test(w.sql))).toBe(true);
  });

  it('duplicate event id is skipped with no writes', async () => {
    const db = fakeDb(['WH-1']);
    const ev = { id: 'WH-1', event_type: 'BILLING.SUBSCRIPTION.ACTIVATED', resource: sub } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('duplicate');
    expect(db.writes.length).toBe(0);
  });

  it('event without workspace link returns no_workspace (no crash)', async () => {
    const db = fakeDb();
    const ev = { id: 'WH-2', event_type: 'BILLING.SUBSCRIPTION.CANCELLED', resource: { id: 'I-UNKNOWN' } } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('no_workspace');
  });

  it('unknown event type returns unhandled', async () => {
    const db = fakeDb();
    const ev = { id: 'WH-3', event_type: 'SOME.OTHER.EVENT', resource: sub } as WebhookEvent;
    expect(await processWebhook(db, ev)).toBe('unhandled');
  });
});

describe('annualTopUp (design/12 floor)', () => {
  it('7 months 20 days remaining -> $70 (20 days free)', () => {
    const end = new Date(Date.now() + 230 * 864e5).toISOString();
    const r = annualTopUp(end);
    expect(r.months).toBe(7);
    expect(r.amountUsd).toBe('70.00');
  });
  it('92 days -> $30', () => {
    expect(annualTopUp(new Date(Date.now() + 92 * 864e5).toISOString()).amountUsd).toBe('30.00');
  });
  it('11 days -> $0 free upgrade', () => {
    const r = annualTopUp(new Date(Date.now() + 11 * 864e5).toISOString());
    expect(r.months).toBe(0);
    expect(r.amountUsd).toBe('0.00');
  });
  it('expired -> $0', () => {
    expect(annualTopUp(new Date(Date.now() - 5 * 864e5).toISOString()).months).toBe(0);
  });
  it('11 months 15 days -> $110', () => {
    expect(annualTopUp(new Date(Date.now() + 345 * 864e5).toISOString()).amountUsd).toBe('110.00');
  });
});
