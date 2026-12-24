import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { parseWebhookEvent, verifyWebhook } from '@/lib/server/waffo';
import { processWaffoEvent } from '@/lib/server/subscription';
import { sendAlert } from '@/lib/server/alerts';

/**
 * POST /api/waffo/webhook — RSA-verified + idempotent Waffo event sink
 * (payment switch PayPal → Waffo), mirroring the failure semantics of the
 * PayPal sink this change retires (src/app/api/paypal/webhook/route.ts):
 * - Invalid/missing `X-Waffo-Signature` → 400 and NOTHING is written to D1
 *   (verification runs before any write; getDb only resolves a binding).
 * - Redelivered event → 200 idempotent no-op: webhook_event.waffo_event_id is
 *   UNIQUE (migration 0013), so one Waffo event can never grant entitlement
 *   twice.
 * - Processing failure → 500 (Waffo retries) + owner alert, and the
 *   idempotency key is released so the retry can reprocess: Waffo may hold
 *   the money while D1 entitlement lags — silent drift is unacceptable
 *   (owner rule).
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });

  const raw = await req.text();
  // Signature FIRST: an unverified delivery never touches the database.
  const ok = await verifyWebhook(req.headers, raw);
  if (!ok) return NextResponse.json({ error: 'invalid_signature' }, { status: 400 });

  const event = parseWebhookEvent(raw);
  if (!event) return NextResponse.json({ error: 'invalid_json' }, { status: 400 });

  let outcome: string;
  try {
    outcome = await processWaffoEvent(db, event);
  } catch (e) {
    // Release the idempotency key so Waffo's retry can reprocess the event.
    await db.prepare(`DELETE FROM webhook_event WHERE waffo_event_id = ?1`).bind(event.id).run().catch(() => {});
    console.error('waffo webhook processing failed', event.id, event.type, e);
    // Owner alert: Waffo state and D1 entitlement may now diverge. Waffo will
    // retry (500); if retries keep failing the owner must know within minutes,
    // not days.
    await sendAlert(
      `⚠️ Waffo webhook 处理失败\n` +
      `事件: ${event.type}\nID: ${event.id}\n` +
      `已返回 500，Waffo 会重试；若持续失败，Waffo 与 D1 权益可能脱节。\n` +
      `错误: ${e instanceof Error ? e.message : String(e)}`,
    );
    return NextResponse.json({ error: 'processing_failed' }, { status: 500 });
  }
  return NextResponse.json({ received: true, outcome });
}
