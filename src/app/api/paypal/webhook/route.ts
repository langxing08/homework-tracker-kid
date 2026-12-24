import { NextResponse } from 'next/server';

/**
 * POST /api/paypal/webhook — RETIRED (payment switch PayPal → Waffo).
 *
 * PayPal events are no longer accepted or processed anywhere: entitlements are
 * written exclusively by RSA-verified, idempotent Waffo webhook events
 * (src/app/api/waffo/webhook/route.ts → processWaffoEvent). This endpoint
 * answers 410 Gone — a permanent signal that also tells any webhook endpoint
 * still registered on the PayPal side to stop delivering (PayPal disables the
 * subscription after repeated non-2xx deliveries). The request body is never
 * read, nothing is written to D1, and no PayPal API call is ever made.
 */
export async function POST() {
  console.warn('[paypal-webhook] delivery rejected: endpoint retired (payments moved to Waffo)');
  return NextResponse.json(
    {
      error: 'paypal_webhook_retired',
      message: 'PayPal webhooks are no longer accepted; subscriptions are processed via Waffo.',
    },
    { status: 410, headers: { 'cache-control': 'no-store' } },
  );
}
