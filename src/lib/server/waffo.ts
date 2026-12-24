/**
 * Waffo subscription payments wrapper — hosted cashier + webhook verify.
 *
 * Implements the @waffo/pancake-ts "WaffoPancake" contract used by the
 * workspace reference site (iish.homes): checkout sessions are created
 * server-side and resolve to a Waffo-hosted cashier page (card data never
 * touches this Worker), and webhook events carry an RSA-SHA256 signature in
 * the `X-Waffo-Signature` header, verified against WAFFO_PUBLIC_KEY.
 *
 * The wrapper speaks that REST/RSA contract directly over Workers fetch +
 * WebCrypto instead of importing the SDK package, so no new registry
 * dependency is added to the pinned lockfile; swapping in the SDK import
 * later is a change confined to this file.
 *
 * Contract prices (owner-fixed, USD): basic-monthly $9.90, basic-annual $99,
 * plus-monthly $19.90, plus-annual $199. Amounts live on the Waffo products
 * provisioned by scripts/waffo-setup.mjs — checkout references product ids
 * only, so the cashier page amount always matches the price list.
 *
 * Environment (platform-bound live keys; never committed):
 * - WAFFO_SECRET_KEY, WAFFO_PUBLIC_KEY
 * - WAFFO_PRODUCT_BASIC, WAFFO_PRODUCT_BASIC_ANNUAL,
 *   WAFFO_PRODUCT_PLUS, WAFFO_PRODUCT_PLUS_ANNUAL (scripts/waffo-setup.mjs output)
 * - WAFFO_API_BASE (optional override; default https://api.waffo.com)
 */

export type WaffoTierId = 'basic' | 'basic-annual' | 'plus' | 'plus-annual';
export type WaffoPlanKey = 'basic-monthly' | 'basic-annual' | 'plus-monthly' | 'plus-annual';

const PRODUCT_ENV: Record<WaffoTierId, string> = {
  basic: 'WAFFO_PRODUCT_BASIC',
  'basic-annual': 'WAFFO_PRODUCT_BASIC_ANNUAL',
  plus: 'WAFFO_PRODUCT_PLUS',
  'plus-annual': 'WAFFO_PRODUCT_PLUS_ANNUAL',
};

/** Map a plan key (checkout body) to its shipsite_tier_id. */
export function tierIdOfPlan(plan: WaffoPlanKey): WaffoTierId {
  return plan === 'basic-monthly' ? 'basic' : plan === 'plus-monthly' ? 'plus' : (plan as WaffoTierId);
}

/** Resolve a shipsite_tier_id to its Waffo product id (env-bound). */
export function productOfTier(tierId: WaffoTierId): string | undefined {
  return process.env[PRODUCT_ENV[tierId]];
}

/** Map a Waffo product id back to its shipsite_tier_id (webhook resolution). */
export function tierOfProductId(productId: string): WaffoTierId | null {
  for (const tierId of Object.keys(PRODUCT_ENV) as WaffoTierId[]) {
    if (process.env[PRODUCT_ENV[tierId]] === productId) return tierId;
  }
  return null;
}

/** True once the live keys and all four product ids are bound. */
export function waffoConfigured(): boolean {
  return (
    !!process.env.WAFFO_SECRET_KEY &&
    !!process.env.WAFFO_PUBLIC_KEY &&
    !!process.env.WAFFO_PRODUCT_BASIC &&
    !!process.env.WAFFO_PRODUCT_BASIC_ANNUAL &&
    !!process.env.WAFFO_PRODUCT_PLUS &&
    !!process.env.WAFFO_PRODUCT_PLUS_ANNUAL
  );
}

export interface CreateCheckoutInput {
  tierId: WaffoTierId;
  /** Echoed back in webhook metadata — links the order to the workspace. */
  workspaceId: string;
  successUrl: string;
  cancelUrl: string;
  customerEmail?: string;
}

export type WaffoCheckoutResult =
  | { ok: true; checkoutUrl: string; sessionId: string }
  | { ok: false; error: 'not_configured' | 'product_not_configured' | 'waffo_error' };

/** Waffo Pancake client — hosted cashier sessions over the REST contract. */
export class WaffoPancake {
  constructor(private readonly secretKey: string) {}

  async createCheckoutSession(input: {
    productId: string;
    workspaceId: string;
    successUrl: string;
    cancelUrl: string;
    customerEmail?: string;
  }): Promise<WaffoCheckoutResult> {
    const apiBase = process.env.WAFFO_API_BASE || 'https://api.waffo.com';
    const res = await fetch(`${apiBase}/v1/checkout/sessions`, {
      method: 'POST',
      headers: { authorization: `Bearer ${this.secretKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        product_id: input.productId,
        quantity: 1,
        currency: 'USD',
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
        ...(input.customerEmail ? { customer_email: input.customerEmail } : {}),
        // Echoed verbatim in webhook events; the webhook handler resolves the
        // workspace from it (same pattern as PayPal custom_id).
        metadata: { workspace_id: input.workspaceId },
      }),
    });
    if (!res.ok) {
      // Log discipline (wrangler.jsonc): status only, never key/PII material.
      console.warn(`waffo checkout session failed status=${res.status}`);
      return { ok: false, error: 'waffo_error' };
    }
    const data = (await res.json().catch(() => null)) as
      | { id?: string; checkout_url?: string; hosted_url?: string; url?: string }
      | null;
    const checkoutUrl = data?.checkout_url ?? data?.hosted_url ?? data?.url ?? null;
    if (!data?.id || !checkoutUrl) {
      console.warn('waffo checkout session response missing id/checkout_url');
      return { ok: false, error: 'waffo_error' };
    }
    return { ok: true, checkoutUrl, sessionId: data.id };
  }
}

/** Create a hosted Waffo cashier session for one of the four SKUs. */
export async function createCheckout(input: CreateCheckoutInput): Promise<WaffoCheckoutResult> {
  const secretKey = process.env.WAFFO_SECRET_KEY;
  if (!secretKey) return { ok: false, error: 'not_configured' };
  const productId = productOfTier(input.tierId);
  if (!productId) return { ok: false, error: 'product_not_configured' };
  return new WaffoPancake(secretKey).createCheckoutSession({
    productId,
    workspaceId: input.workspaceId,
    successUrl: input.successUrl,
    cancelUrl: input.cancelUrl,
    customerEmail: input.customerEmail,
  });
}

export interface WaffoWebhookEvent {
  /** Waffo event id — the idempotency key for entitlement writes. */
  id: string;
  /** Event type, e.g. checkout.completed / subscription.renewed / refund.completed. */
  type: string;
  /** Payload: order/subscription ids, metadata.workspace_id, amounts, status. */
  data: Record<string, unknown>;
}

/** Parse a webhook body into {id, type, data}; null when malformed. */
export function parseWebhookEvent(rawBody: string): WaffoWebhookEvent | null {
  try {
    const parsed = JSON.parse(rawBody) as { id?: unknown; type?: unknown; event?: unknown; data?: unknown };
    const id = typeof parsed.id === 'string' ? parsed.id : null;
    const type = typeof parsed.type === 'string' ? parsed.type : typeof parsed.event === 'string' ? parsed.event : null;
    if (!id || !type) return null;
    const data = parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data) ? parsed.data : {};
    return { id, type, data: data as Record<string, unknown> };
  } catch {
    return null;
  }
}

/**
 * Verify `X-Waffo-Signature`: RSA-SHA256 (RSASSA-PKCS1-v1_5) over the RAW
 * request body, base64/base64url-encoded, either as the bare digest or in
 * `t=<timestamp>,v1=<digest>` form, checked against WAFFO_PUBLIC_KEY.
 * Any failure — missing key, malformed header/key, bad signature — returns
 * false and the caller must reject the delivery.
 */
export async function verifyWebhook(headers: Headers, rawBody: string): Promise<boolean> {
  const publicKeyPem = process.env.WAFFO_PUBLIC_KEY;
  const header = headers.get('x-waffo-signature');
  if (!publicKeyPem || !header) return false;
  const signature = extractSignature(header);
  if (!signature) return false;
  try {
    const key = await crypto.subtle.importKey(
      'spki',
      base64ToArrayBuffer(pemPublicKeyBody(publicKeyPem)),
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    return await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      key,
      base64ToArrayBuffer(signature),
      new TextEncoder().encode(rawBody),
    );
  } catch {
    return false;
  }
}

/** Accept the bare base64 digest or `t=...,v1=...` (comma/space separated). */
function extractSignature(header: string): string | null {
  const trimmed = header.trim();
  if (!trimmed.includes('=')) return trimmed;
  const v1 = trimmed.split(/[,\s]+/).find((part) => part.startsWith('v1='));
  return v1 ? v1.slice(3) : null;
}

/** Strip PEM armor (tolerating literal \n from secret stores) down to base64 DER. */
function pemPublicKeyBody(pem: string): string {
  return pem
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN PUBLIC KEY-----/, '')
    .replace(/-----END PUBLIC KEY-----/, '')
    .replace(/\s+/g, '');
}

/** base64/base64url → bytes (Workers-safe; no Node Buffer dependency). */
function base64ToArrayBuffer(value: string): ArrayBuffer {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
