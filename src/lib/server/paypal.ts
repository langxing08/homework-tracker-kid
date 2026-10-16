/**
 * PayPal REST client (design/12): token caching, plan ids, subscription ops,
 * webhook signature verification. Runs on Workers fetch.
 *
 * Environment routing (owner directive 2026-10-15): production domain
 * homework-kid.online uses LIVE PayPal; the staging preview
 * (staging-homework-tracker-for-kids.dennis-donght.workers.dev) stays on
 * SANDBOX. Preview and production are versions of the SAME worker sharing one
 * secret set, so the discriminator is the request HOST — no manual switch.
 * Non-request scopes (cron internal fetch, build, tests) resolve to live,
 * which is the production money path.
 *
 * Secrets (per env): PAYPAL_{LIVE,SANDBOX}_CLIENT_ID / _CLIENT_SECRET /
 * _WEBHOOK_ID / _PLAN_BASIC_MONTHLY / _PLAN_BASIC_ANNUAL /
 * _PLAN_PLUS_MONTHLY / _PLAN_PLUS_ANNUAL.
 */

export type PpEnv = 'live' | 'sandbox';

const API_BASES: Record<PpEnv, string> = {
  live: 'https://api-m.paypal.com',
  sandbox: 'https://api-m.sandbox.paypal.com',
};

interface Creds {
  id?: string;
  secret?: string;
  webhookId?: string;
  plans: Partial<Record<PlanKey, string>>;
}

function credsOf(env: PpEnv): Creds {
  const p = env === 'live' ? 'PAYPAL_LIVE_' : 'PAYPAL_SANDBOX_';
  return {
    id: process.env[`${p}CLIENT_ID`],
    secret: process.env[`${p}CLIENT_SECRET`],
    webhookId: process.env[`${p}WEBHOOK_ID`],
    plans: {
      'basic-monthly': process.env[`${p}PLAN_BASIC_MONTHLY`],
      'basic-annual': process.env[`${p}PLAN_BASIC_ANNUAL`],
      'plus-monthly': process.env[`${p}PLAN_PLUS_MONTHLY`],
      'plus-annual': process.env[`${p}PLAN_PLUS_ANNUAL`],
    },
  };
}

/** Host-based env resolution; see file header. */
export async function currentPaypalEnv(): Promise<PpEnv> {
  try {
    const { headers } = await import('next/headers');
    const host = ((await headers()).get('host') ?? '').toLowerCase();
    if (host.endsWith('.workers.dev')) return 'sandbox';
    return 'live'; // homework-kid.online and any unknown host → money path
  } catch {
    return 'live'; // no request scope (cron/build/test)
  }
}

interface TokenCache { token: string; expiresAt: number; }
const cached: Partial<Record<PpEnv, TokenCache>> = {};

export function paypalConfigured(): boolean {
  return (['live', 'sandbox'] as PpEnv[]).some((env) => {
    const c = credsOf(env);
    return !!(c.id && c.secret && c.webhookId);
  });
}

export async function ppToken(env?: PpEnv): Promise<string | null> {
  const e = env ?? (await currentPaypalEnv());
  const hit = cached[e];
  if (hit && hit.expiresAt > Date.now() + 30_000) return hit.token;
  const c = credsOf(e);
  if (!c.id || !c.secret) return null;
  const res = await fetch(`${API_BASES[e]}/v1/oauth2/token`, {
    method: 'POST',
    headers: { authorization: `Basic ${btoa(`${c.id}:${c.secret}`)}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) return null;
  const j = (await res.json()) as { access_token: string; expires_in: number };
  cached[e] = { token: j.access_token, expiresAt: Date.now() + j.expires_in * 1000 };
  return j.access_token;
}

async function pp<T>(method: string, path: string, body?: unknown): Promise<{ ok: boolean; status: number; data: T | null }> {
  const env = await currentPaypalEnv();
  const token = await ppToken(env);
  if (!token) return { ok: false, status: 500, data: null };
  const res = await fetch(`${API_BASES[env]}${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await res.json().catch(() => null)) as T | null;
  return { ok: res.ok, status: res.status, data };
}

export type PlanKey = 'basic-monthly' | 'basic-annual' | 'plus-monthly' | 'plus-annual';

export function planIdOf(key: PlanKey, env?: PpEnv): string | undefined {
  return credsOf(env ?? 'live').plans[key];
}

/** Map a PayPal plan id back to a plan key. Live and sandbox plan ids are
 * distinct; check both so webhooks/reconcile resolve regardless of origin. */
export function planKeyOfId(id: string): PlanKey | null {
  for (const env of ['live', 'sandbox'] as PpEnv[]) {
    for (const key of ['basic-monthly', 'basic-annual', 'plus-monthly', 'plus-annual'] as PlanKey[]) {
      if (credsOf(env).plans[key] === id) return key;
    }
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
  const env = await currentPaypalEnv();
  const plan_id = credsOf(env).plans[planKey];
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
  const env = await currentPaypalEnv();
  const plan_id = credsOf(env).plans[newPlanKey];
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
    amount ? { amount: { total: amount.total, currency_code: amount.currency_code ?? 'USD' } } : {},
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

/** Verify webhook signature per PayPal spec. The webhook id must match the
 * env the event was registered in — resolved from the receiving host:
 * live events arrive on homework-kid.online, sandbox events on staging. */
export async function verifyWebhookSignature(headers: Headers, rawBody: string): Promise<boolean> {
  const env = await currentPaypalEnv();
  const webhookId = credsOf(env).webhookId;
  if (!webhookId) return false;
  const token = await ppToken(env);
  if (!token) return false;
  const res = await fetch(`${API_BASES[env]}/v1/notifications/verify-webhook-signature`, {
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
