import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { verifyWebhookSignature } from '@/lib/server/paypal';
import { processWebhook, type WebhookEvent } from '@/lib/server/subscription';
import { sendAlert } from '@/lib/server/alerts';

/**
 * POST /api/paypal/webhook — verified + idempotent PayPal event sink (design/12 D2/D3).
 * Invalid signature → 400 (dropped). Duplicates → 200 (idempotent no-op).
 * Processing failure → 500 (PayPal retries) + owner Telegram alert: PayPal has the
 * money but D1 entitlement may lag; silent drift is unacceptable (owner rule).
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

  let outcome: string;
  try {
    outcome = await processWebhook(db, event);
  } catch (e) {
    // release the idempotency key so PayPal's retry can reprocess (design/12 D2)
    await db.prepare(`DELETE FROM webhook_event WHERE id = ?1`).bind(event.id).run().catch(() => {});
    console.error('webhook processing failed', event.id, event.event_type, e);
    // Owner alert: PayPal state and D1 entitlement may now diverge. PayPal will
    // retry (500), but if retries keep failing the weekly reconcile is the only
    // other safety net — the owner must know within minutes, not days.
    await sendAlert(
      `⚠️ PayPal webhook 处理失败\n` +
      `事件: ${event.event_type}\nID: ${event.id}\n` +
      `已返回 500，PayPal 会重试；若持续失败，PayPal 与 D1 权益可能脱节（对账 cron 周日兜底）。\n` +
      `错误: ${e instanceof Error ? e.message : String(e)}`,
    );
    return NextResponse.json({ error: 'processing_failed' }, { status: 500 });
  }
  return NextResponse.json({ received: true, outcome });
}
