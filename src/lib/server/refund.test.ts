import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  periodDaysOf,
  wholeDaysUsed,
  money,
  quoteRefund,
  executeRefund,
  REFUND_WINDOW_DAYS,
  REFUND_POLICY,
} from './refund';

process.env.WAFFO_SECRET_KEY = 'test-secret';

// ---- Waffo REST stubs (global fetch) ----
interface Tx { id: string; status: string; amount?: { value: string }; fee?: { value: string }; created_at: string }
const TXS: Tx[] = [];
let refundOk = true;
let lastRefundBody: string | null = null;
let cancelCalls = 0;

const jsonRes = (ok: boolean, status: number, body: unknown): Response =>
  ({ ok, status, json: async () => body }) as unknown as Response;

const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = String(input);
  if (url.includes('/transactions')) return jsonRes(true, 200, { transactions: TXS });
  if (url.endsWith('/refunds')) {
    lastRefundBody = typeof init?.body === 'string' ? init.body : null;
    return refundOk
      ? jsonRes(true, 201, { id: 'R1', status: 'pending' })
      : jsonRes(false, 500, null);
  }
  if (url.includes('/cancel')) {
    cancelCalls += 1;
    return jsonRes(true, 200, { id: 'W-SUB-1', status: 'cancel_at_period_end' });
  }
  return jsonRes(false, 404, null);
});
vi.stubGlobal('fetch', fetchMock);

beforeEach(() => {
  TXS.length = 0;
  refundOk = true;
  lastRefundBody = null;
  cancelCalls = 0;
  fetchMock.mockClear();
});

// ---- fake D1 ----
function fakeDb(sub: Record<string, unknown> | null, refunds: Record<string, unknown>[] = []) {
  const writes: { sql: string; binds: unknown[] }[] = [];
  const state = { forceInsertFail: false };
  const db = {
    writes,
    state,
    prepare(sql: string) {
      const binds: unknown[] = [];
      return {
        bind(...b: unknown[]) { binds.push(...b); return this; },
        async first<T>() {
          if (/FROM refund/.test(sql)) return (refunds.find((r) => r.workspace_id === binds[0]) ?? null) as T | null;
          if (/FROM subscription/.test(sql)) return sub as T | null;
          return null as T | null;
        },
        async run() {
          if (state.forceInsertFail && /INSERT INTO refund/.test(sql)) throw new Error('UNIQUE constraint failed: refund.workspace_id');
          writes.push({ sql, binds });
          return { success: true };
        },
      };
    },
  };
  return db as any;
}

const ROW = {
  waffo_subscription_id: 'W-SUB-1',
  status: 'active',
  current_period_start: '2026-09-24T10:00:00Z',
  current_period_end: '2026-10-24T10:00:00Z',
};

const NOW = Date.parse('2026-09-26T10:00:00Z'); // 2 days after first charge

function TXs_reset(time: string) {
  TXS.length = 0;
  TXS.push({ id: 'C1', status: 'completed', amount: { value: '9.90' }, created_at: time });
}

describe('refund math', () => {
  it('periodDaysOf: 30-day month, clamps, DST-safe', () => {
    expect(periodDaysOf('2026-09-24T10:00:00Z', '2026-10-24T10:00:00Z')).toBe(30);
    expect(periodDaysOf('2026-01-31T00:00:00Z', '2026-02-28T00:00:00Z')).toBe(28);
    expect(periodDaysOf('bad', 'bad')).toBe(30);
    expect(periodDaysOf('2026-10-24T10:00:00Z', '2026-09-24T10:00:00Z')).toBe(30);
  });
  it('wholeDaysUsed: floor + 1, same-day = 1 (no free day)', () => {
    expect(wholeDaysUsed('2026-09-26T09:00:00Z', NOW)).toBe(1);
    expect(wholeDaysUsed('2026-09-24T10:00:00Z', NOW)).toBe(3);
    expect(wholeDaysUsed('2026-09-19T10:00:00Z', NOW)).toBe(8);
  });
  it('money rounds to cents', () => {
    expect(money(9.156)).toBe('9.16');
    expect(money(0)).toBe('0.00');
  });
});

describe('quoteRefund eligibility', () => {
  it('basic monthly $9.90, 2 elapsed days → days_used=3 → 9.90 − fee(0) − 3×0.33', async () => {
    TXs_reset('2026-09-24T10:00:00Z');
    const db = fakeDb({ ...ROW });
    const q = await quoteRefund(db, 'ws1', NOW);
    expect(q.eligible).toBe(true);
    if (q.eligible) {
      expect(q.paid).toBe(9.9);
      expect(q.periodDays).toBe(30);
      expect(q.daysUsed).toBe(3); // floor(2)+1 — day of purchase counts as used
      expect(q.dailyRate).toBeCloseTo(0.33, 2);
      expect(q.refundAmount).toBeCloseTo(9.9 - 0 - 3 * 0.33, 2); // 8.91
    }
  });
  it('rejected after 7 days (request window)', async () => {
    TXs_reset('2026-09-15T10:00:00Z');
    const db = fakeDb({ ...ROW, current_period_start: '2026-09-15T10:00:00Z', current_period_end: '2026-10-15T10:00:00Z' });
    const q = await quoteRefund(db, 'ws1', NOW);
    expect(q).toEqual({ eligible: false, reason: 'window_expired' });
  });
  it('rejected for renewals (2+ completed charges)', async () => {
    TXs_reset('2026-09-24T10:00:00Z');
    TXS.push({ id: 'C2', status: 'completed', amount: { value: '9.90' }, created_at: '2026-09-25T12:00:00Z' });
    const db = fakeDb({ ...ROW, current_period_start: '2026-09-25T12:00:00Z', current_period_end: '2026-10-25T12:00:00Z' });
    const q = await quoteRefund(db, 'ws1', NOW);
    expect(q).toEqual({ eligible: false, reason: 'not_first_charge' });
  });
  it('rejected once already refunded (unique ledger row)', async () => {
    TXs_reset('2026-09-24T10:00:00Z');
    const db = fakeDb({ ...ROW }, [{ workspace_id: 'ws1', status: 'completed' }]);
    const q = await quoteRefund(db, 'ws1', NOW);
    expect(q).toEqual({ eligible: false, reason: 'already_refunded' });
  });
  it('no subscription → no_subscription', async () => {
    const db = fakeDb(null);
    const q = await quoteRefund(db, 'ws1');
    expect(q).toEqual({ eligible: false, reason: 'no_subscription' });
  });
  it('legacy PayPal-only row (no Waffo handle) → no_subscription, no calls', async () => {
    TXs_reset('2026-09-24T10:00:00Z');
    const db = fakeDb({ paypal_subscription_id: 'I-1', status: 'active', current_period_start: '2026-09-24T10:00:00Z', current_period_end: '2026-10-24T10:00:00Z' });
    const q = await quoteRefund(db, 'ws1', NOW);
    expect(q).toEqual({ eligible: false, reason: 'no_subscription' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('executeRefund', () => {
  it('full happy path: fee subtracted, exact amount POSTed to Waffo, sub cancelled + downgraded + terms recorded', async () => {
    TXs_reset('2026-09-24T10:00:00Z');
    TXS[0].fee = { value: '0.74' };
    const db = fakeDb({ ...ROW });
    const r = await executeRefund(db, 'ws1', NOW);
    expect(r.ok).toBe(true);
    if (r.ok) {
      // 9.90 − 0.74 (real fee from the charge) − 3×0.33 = 8.17 (day of purchase counts as used)
      expect(r.refundAmount).toBeCloseTo(9.9 - 0.74 - 3 * 0.33, 2);
    }
    expect(lastRefundBody).toBeTruthy();
    expect(JSON.parse(lastRefundBody!).charge_id).toBe('C1');
    expect(JSON.parse(lastRefundBody!).amount.value).toBe('8.17');
    expect(cancelCalls).toBe(1);
    expect(db.writes.find((w: { sql: string }) => /SET status='expired'/.test(w.sql))).toBeTruthy();
    expect(db.writes.find((w: { sql: string }) => /INSERT INTO refund/.test(w.sql))).toBeTruthy();
    const hist = db.writes.find((w: { sql: string }) => /INSERT INTO subscription_history/.test(w.sql));
    expect(hist).toBeTruthy();
    expect(String(hist?.binds?.[7])).toContain('original payment method');
    expect(String(hist?.binds?.[7])).toContain('5 business days');
  });
  it('double submit blocked by UNIQUE(workspace_id) before any Waffo refund call', async () => {
    TXs_reset('2026-09-24T10:00:00Z');
    const db = fakeDb({ ...ROW });
    db.state.forceInsertFail = true;
    const r = await executeRefund(db, 'ws1', NOW);
    expect(r).toEqual({ ok: false, error: 'already_refunded' });
    expect(lastRefundBody).toBeNull();
  });
  it('failed Waffo refund marks ledger failed, no downgrade, no cancel', async () => {
    TXs_reset('2026-09-24T10:00:00Z');
    refundOk = false;
    const db = fakeDb({ ...ROW });
    const r = await executeRefund(db, 'ws1', NOW);
    expect(r).toEqual({ ok: false, error: 'waffo_error' });
    expect(db.writes.find((w: { sql: string }) => /SET status='expired'/.test(w.sql))).toBeFalsy();
    expect(db.writes.find((w: { sql: string }) => /refund SET status='failed'/.test(w.sql))).toBeTruthy();
    expect(cancelCalls).toBe(0);
  });
  it('window constant is 7', () => expect(REFUND_WINDOW_DAYS).toBe(7));
  it('refund terms: original payment method, within 5 business days', () => {
    expect(REFUND_POLICY.method).toContain('original payment method');
    expect(REFUND_POLICY.timeline).toContain('5 business days');
  });
});
