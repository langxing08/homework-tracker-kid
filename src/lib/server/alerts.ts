/**
 * Ops alerts to the owner's Telegram home chat (via the existing bot).
 * Used for money-path failures (e.g. PayPal webhook processing) where silent
 * data drift between PayPal and D1 is unacceptable.
 *
 * Requires secrets: TELEGRAM_BOT_TOKEN, ALERT_CHAT_ID (worker-level, shared
 * by production and preview — alerts from both environments carry their origin).
 */

const TELEGRAM_API = 'https://api.telegram.org';

export async function sendAlert(message: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.ALERT_CHAT_ID;
  if (!token || !chatId) {
    // Never alert about a failed alert from within the failing request path.
    console.error('sendAlert: missing TELEGRAM_BOT_TOKEN or ALERT_CHAT_ID');
    return;
  }
  try {
    await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message.slice(0, 4000),
        disable_web_page_preview: true,
      }),
    });
  } catch (e) {
    console.error('sendAlert: telegram fetch failed', e);
  }
}
