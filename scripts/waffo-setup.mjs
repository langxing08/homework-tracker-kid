#!/usr/bin/env node
/**
 * Waffo product setup — one-time provisioning of the 4 subscription SKUs for
 * homework-kid.online (payment switch PayPal → Waffo).
 *
 * Contract prices (owner-fixed, USD — do not change):
 *   shipsite_tier_id    price                 env var
 *   basic               $9.90  per month      WAFFO_PRODUCT_BASIC
 *   basic-annual        $99    per year       WAFFO_PRODUCT_BASIC_ANNUAL
 *   plus                $19.90 per month      WAFFO_PRODUCT_PLUS
 *   plus-annual         $199   per year       WAFFO_PRODUCT_PLUS_ANNUAL
 *
 * Every product carries `metadata.shipsite_tier_id` so webhook events map
 * back to plan/tier without a database lookup. The script is rerun-safe:
 * existing products (matched by shipsite_tier_id) are reused, not duplicated,
 * and a unit_amount mismatch with the contract price is reported loudly.
 *
 * Output: the WAFFO_PRODUCT_* mapping to bind to the production Worker
 * (Cloudflare dashboard or `wrangler secret put`). Secrets
 * (WAFFO_SECRET_KEY / WAFFO_PUBLIC_KEY) are platform-bound — this script
 * never prints or persists any secret value.
 *
 * Usage:
 *   WAFFO_SECRET_KEY=... npm run setup:waffo
 */

const API_BASE = process.env.WAFFO_API_BASE || 'https://api.waffo.com';
const SECRET_KEY = process.env.WAFFO_SECRET_KEY;

const PRODUCTS = [
  { tierId: 'basic',        envVar: 'WAFFO_PRODUCT_BASIC',        name: 'Homework Tracker Basic (monthly)', priceUsd: '9.90',  unitAmountCents: 990,   interval: 'month' },
  { tierId: 'basic-annual', envVar: 'WAFFO_PRODUCT_BASIC_ANNUAL', name: 'Homework Tracker Basic (annual)',  priceUsd: '99',    unitAmountCents: 9900,  interval: 'year' },
  { tierId: 'plus',         envVar: 'WAFFO_PRODUCT_PLUS',         name: 'Homework Tracker Plus (monthly)',  priceUsd: '19.90', unitAmountCents: 1990,  interval: 'month' },
  { tierId: 'plus-annual',  envVar: 'WAFFO_PRODUCT_PLUS_ANNUAL',  name: 'Homework Tracker Plus (annual)',   priceUsd: '199',   unitAmountCents: 19900, interval: 'year' },
];

const PERIOD_LABEL = { month: '/mo', year: '/yr' };

async function waffo(method, path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { authorization: `Bearer ${SECRET_KEY}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

function productIdOf(data) {
  if (!data || typeof data !== 'object') return null;
  if (typeof data.id === 'string') return data.id;
  if (data.product && typeof data.product.id === 'string') return data.product.id;
  return null;
}

async function main() {
  if (!SECRET_KEY) {
    console.error('error: WAFFO_SECRET_KEY is required (the live key is platform-bound; pass it only to this process):');
    console.error('  WAFFO_SECRET_KEY=... npm run setup:waffo');
    process.exit(1);
  }

  // Index existing products by metadata.shipsite_tier_id so reruns reuse instead of duplicating.
  const list = await waffo('GET', '/v1/products?limit=100');
  if (!list.ok) {
    console.error(`error: listing Waffo products failed (status=${list.status}). Check WAFFO_SECRET_KEY / WAFFO_API_BASE.`);
    process.exit(1);
  }
  const items = Array.isArray(list.data) ? list.data : (list.data && list.data.products) || [];
  const existing = new Map();
  for (const product of items) {
    const tierId = product && product.metadata && product.metadata.shipsite_tier_id;
    if (typeof tierId === 'string') existing.set(tierId, product);
  }

  const mapping = [];
  let failed = false;
  for (const spec of PRODUCTS) {
    const price = `$${spec.priceUsd}${PERIOD_LABEL[spec.interval]}`;
    const found = existing.get(spec.tierId);
    if (found) {
      const id = productIdOf(found);
      if (!id) {
        console.error(`FAILED  ${spec.tierId} (existing product has no id)`);
        failed = true;
        continue;
      }
      const cents = found.pricing && found.pricing.unit_amount;
      if (cents !== undefined && cents !== spec.unitAmountCents) {
        console.warn(
          `warning: ${spec.tierId} exists with unit_amount=${cents}; contract price is ${spec.unitAmountCents} minor units ($${spec.priceUsd} USD) — fix it in the Waffo dashboard.`,
        );
      }
      mapping.push([spec.envVar, id]);
      console.log(`exists  ${spec.tierId.padEnd(13)} ${id}  (${price})`);
      continue;
    }
    const created = await waffo('POST', '/v1/products', {
      name: spec.name,
      metadata: { shipsite_tier_id: spec.tierId },
      pricing: {
        currency: 'USD',
        unit_amount: spec.unitAmountCents, // minor units: 990 = $9.90
        recurring_interval: spec.interval,
      },
    });
    const id = productIdOf(created.data);
    if (!created.ok || !id) {
      console.error(`FAILED  ${spec.tierId} (status=${created.status})`);
      failed = true;
      continue;
    }
    mapping.push([spec.envVar, id]);
    console.log(`created ${spec.tierId.padEnd(13)} ${id}  (${price})`);
  }

  if (failed) {
    console.error('\nOne or more products failed — fix the cause and rerun (the script is rerun-safe).');
    process.exit(1);
  }

  console.log('\nBind these to the production Worker (Cloudflare dashboard or `wrangler secret put`), then redeploy:\n');
  for (const [envVar, id] of mapping) {
    console.log(`${envVar}=${id}`);
  }
  console.log('\nSecrets WAFFO_SECRET_KEY / WAFFO_PUBLIC_KEY stay platform-bound — never printed here.');
}

main();
