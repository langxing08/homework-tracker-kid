/**
 * PayPal REST client (design/12): token caching, plan ids, subscription ops,
 * webhook signature verification. Runs on Workers fetch.
 */

const API_BASE = process.env.PAYPAL_ENV === 'live'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com';

interface TokenCache { token: string; expiresAt: number; }
let cached: TokenCache | null = null;

export function paypalConfigured(): boolean {
  return !!(process.env.PAYPAL_ENV && process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET && process.env.PAYPAL_WEBHOOK_ID);
}

export async function ppToken(): Promise<string | null> {
  if (cached && cached.expiresAt > Date.now() + 30_000) return cached.token;
  const id = process.env.PAYPAL_CLIENT_ID;
  const sec = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !sec) return null;
  const res = await fetch(`${API_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: { authorization: `Basic ${btoa(`${id}:${sec}`)}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) return null;
  const j = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: j.access_token, expiresAt: Date.now() + j.expires_in * 1000 };
  return cached.token;
}

async function pp<T>(method: string, path: string, body?: unknown): Promise<{ ok: boolean; status: number; data: T | null }> {
  const token = await ppToken();
  if (!token) return { ok: false, status: 500, data: null };
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await res.json().catch(() => null)) as T | null;
  return { ok: res.ok, status: res.status, data };
}

export type PlanKey = 'basic-monthly' | 'basic-annual' | 'plus-monthly' | 'plus-annual';

export function planIdOf(key: PlanKey): string | undefined {
  return {
    'basic-monthly': process.env.PAYPAL_PLAN_BASIC_MONTHLY,
    'basic-annual': process.env.PAYPAL_PLAN_BASIC_ANNUAL,
    'plus-monthly': process.env.PAYPAL_PLAN_PLUS_MONTHLY,
    'plus-annual': process.env.PAYPAL_PLAN_PLUS_ANNUAL,
  }[key];
}

export function planKeyOfId(id: string): PlanKey | null {
  for (const key of ['basic-monthly', 'basic-annual', 'plus-monthly', 'plus-annual'] as PlanKey[]) {
    if (planIdOf(key) === id) return key;
  }
  return null;
}

export interface PpSubscription {
  id: string;
  plan_id: string;
  status: string;
  start_time?: string;
  billing_info?: {
    next_billing_time?: string;
    last_payment?: { time?: string; amount?: { value?: string } };
    cycle_start?: string; // not always present
  };
  subscriber?: { payer_id?: string };
  links?: { href: string; rel: string }[];
}

export async function getSubscription(id: string) {
  return pp<PpSubscription>('GET', `/v1/billing/subscriptions/${id}`);
}

export async function cancelSubscription(id: string, reason: string) {
  return pp<unknown>('POST', `/v1/billing/subscriptions/${id}/cancel`, { reason });
}

/** Create a new subscription; returns approve link for user consent.
 * startTime (ISO): defer first charge until this date (cycle-switch flow,
 * verified in sandbox 2026-09-23: approval charges $0, first charge on start_time). */
export async function createSubscription(planKey: PlanKey, customId: string, startTime?: string) {
  const plan_id = planIdOf(planKey);
  if (!plan_id) return { ok: false as const, error: 'plan_not_configured' };
  const r = await pp<{ id: string; links: { href: string; rel: string }[] }>('POST', '/v1/billing/subscriptions', {
    plan_id,
    custom_id: customId, // workspace id — matched in webhook
    ...(startTime ? { start_time: startTime } : {}),
    application_context: {
      brand_name: 'Homework Tracker',
      locale: 'en-US',
      shipping_preference: 'NO_SHIPPING',
      user_action: 'SUBSCRIBE_NOW',
    },
  });
  if (!r.ok || !r.data) return { ok: false as const, error: 'paypal_error' };
  const approve = r.data.links?.find((l) => l.rel === 'approve')?.href ?? null;
  return { ok: true as const, subscriptionId: r.data.id, approveUrl: approve };
}

/** Revise (upgrade) an existing subscription to a new plan under the same product. */
export async function reviseSubscription(subscriptionId: string, newPlanKey: PlanKey) {
  const plan_id = planIdOf(newPlanKey);
  if (!plan_id) return { ok: false as const, error: 'plan_not_configured' };
  const r = await pp<{ links: { href: string; rel: string }[] }>('POST', `/v1/billing/subscriptions/${subscriptionId}/revise`, { plan_id });
  if (!r.ok || !r.data) return { ok: false as const, error: 'paypal_error' };
  const approve = r.data.links?.find((l) => l.rel === 'approve')?.href ?? null;
  return { ok: true as const, approveUrl: approve };
}

/** One-time order for the annual upgrade top-up. */
export async function createTopUpOrder(workspaceId: string, amountUsd: string) {
  const r = await pp<{ id: string; links: { href: string; rel: string }[] }>('POST', '/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{
      custom_id: `topup:${workspaceId}`,
      amount: { currency_code: 'USD', value: amountUsd },
      description: 'Plus upgrade top-up (remaining months)',
    }],
    application_context: {
      brand_name: 'Homework Tracker',
      user_action: 'PAY_NOW',
      return_url: `${process.env.APP_ORIGIN}/checkout?plan=plus&billing=annual&topup=done`,
      cancel_url: `${process.env.APP_ORIGIN}/checkout?plan=plus&billing=annual`,
    },
  });
  if (!r.ok || !r.data) return { ok: false as const, error: 'paypal_error' };
  const approve = r.data.links?.find((l) => l.rel === 'approve')?.href ?? null;
  return { ok: true as const, orderId: r.data.id, approveUrl: approve };
}

/** Capture an approved top-up order (server-side, funds actually move here). */
export async function captureOrder(orderId: string) {
  const r = await pp<{ id: string; status: string }>('POST', `/v2/checkout/orders/${orderId}/capture`, {});
  if (!r.ok || !r.data) return { ok: false as const, error: 'paypal_error' };
  return { ok: true as const, status: r.data.status };
}

export interface PpSale {
  id: string;
  amount: { currency_code: string; value: string };
  transaction_fee?: { currency_code: string; value: string };
  status: string;
  create_time: string;
}

/** Sale (charge) details incl. the real processing fee. */
export async function getSale(saleId: string) {
  return pp<PpSale>('GET', `/v1/payments/sale/${saleId}`);
}

/** Refund a captured sale transaction, in full or in part.
 * NOTE: v1 refund uses `amount.total` (not v2's `value`) — verified sandbox
 * 2026-09-24: {value} → VALIDATION_ERROR, {total} → 201. */
export async function refundSale(saleId: string, amount?: { total: string; currency_code?: string }) {
  return pp<{ id: string; state: string; amount?: { total: string } }>(
    'POST',
    `/v1/payments/sale/${saleId}/refund`,
    amount ? { amount: { total: amount.total, currency: amount.currency_code ?? 'USD' } } : {},
  );
}

/** Transactions (charges) of a subscription in a window, newest first.
 * start_time/end_time are REQUIRED by PayPal (verified sandbox 2026-09-24). */
export async function listSubscriptionTransactions(subscriptionId: string, startTime: string, endTime: string) {
  const q = `start_time=${encodeURIComponent(startTime)}&end_time=${encodeURIComponent(endTime)}`;
  return pp<{ transactions: PpSubTransaction[]; total_items?: number }>(
    'GET',
    `/v1/billing/subscriptions/${subscriptionId}/transactions?${q}`,
  );
}

export interface PpSubTransaction {
  id: string;
  status: string; // COMPLETED
  amount?: { currency_code: string; value: string }; // absent when breakdown present
  amount_with_breakdown?: {
    gross_amount: { currency_code: string; value: string };
    fee_amount?: { currency_code: string; value: string };
    net_amount?: { currency_code: string; value: string };
  };
  time: string;
  payer_email?: string;
}

/** Verify webhook signature per PayPal spec. */
export async function verifyWebhookSignature(headers: Headers, rawBody: string): Promise<boolean> {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) return false;
  const token = await ppToken();
  if (!token) return false;
  const res = await fetch(`${API_BASE}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      auth_algo: headers.get('paypal-auth-algo'),
      cert_url: headers.get('paypal-cert-url'),
      transmission_id: headers.get('paypal-transmission-id'),
      transmission_sig: headers.get('paypal-transmission-sig'),
      transmission_time: headers.get('paypal-transmission-time'),
      webhook_id: webhookId,
      webhook_event: JSON.parse(rawBody),
    }),
  });
  if (!res.ok) return false;
  const j = (await res.json()) as { verification_status: string };
  return j.verification_status === 'SUCCESS';
}
