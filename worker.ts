/**
 * Custom worker entry (OpenNext "custom worker" pattern, design/10 D2).
 * Re-uses the generated fetch handler and adds a scheduled() handler for the
 * Sunday cron triggers (wrangler.jsonc: 22:00 & 23:00 UTC Sundays; the route
 * itself checks for Sunday 15:00 PT — DST-safe).
 */

// @ts-ignore `.open-next/worker.js` is generated at build time
import handler from './.open-next/worker.js';

interface ScheduledEnv {
  CRON_SECRET?: string;
  APP_ORIGIN?: string;
}

export default {
  fetch: (request: Request, env: Record<string, unknown>, ctx: ExecutionContext) =>
    handler.fetch(request, env, ctx),

  async scheduled(controller: { cron?: string }, env: ScheduledEnv, ctx: { waitUntil: (p: Promise<unknown>) => void }) {
    const secret = env.CRON_SECRET;
    if (!secret) return;
    const origin = env.APP_ORIGIN ?? 'https://homework-kid.online';
    // Sunday 15:00 PT copy-week; every day: cycle-switch reconciliation (design/14)
    const jobs = [
      `${origin}/api/internal/copy-week-cron`,
      `${origin}/api/internal/switch-reconcile`,
    ];
    ctx.waitUntil(
      Promise.all(
        jobs.map((url) =>
          handler.fetch(new Request(url, { headers: { authorization: `Bearer ${secret}` } }), env as unknown as Record<string, unknown>, ctx as unknown as ExecutionContext)
            .then(async (res: Response) => {
              console.log(`[cron ${controller.cron ?? ''}] ${url.split('/').pop()} status=${res.status}`, await res.text().catch(() => ''));
            }),
        ),
      ),
    );
  },
} as ExportedHandler<ScheduledEnv>;
