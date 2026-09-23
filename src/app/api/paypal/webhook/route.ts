import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { verifyWebhookSignature } from '@/lib/server/paypal';
import { processWebhook, type WebhookEvent } from '@/lib/server/subscription';

/**
 * POST /api/paypal/webhook — verified + idempotent PayPal event sink (design/12 D2/D3).
 * Invalid signature → 400 (dropped). Duplicates → 200 (idempotent no-op).
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });

  const raw = await req.text();
  const ok = await verifyWebhookSignature(req.headers, raw);
  if (!ok) return NextResponse.json({ error: 'invalid_signature' }, { status: 400 });

  let event: WebhookEvent;
  try {
    event = JSON.parse(raw) as WebhookEvent;
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const outcome = await processWebhook(db, event);
  return NextResponse.json({ received: true, outcome });
}
