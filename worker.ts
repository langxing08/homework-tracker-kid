/**
 * Custom worker entry (OpenNext "custom worker" pattern, design/10 D2).
 * Re-uses the generated fetch handler and adds a scheduled() handler for the
 * Sunday cron triggers (wrangler.jsonc: 22:00 & 23:00 UTC Sundays; the route
 * itself checks for Sunday 15:00 PT — DST-safe).
 */

// @ts-ignore `.open-next/worker.js` is generated at build time
import handler from './.open-next/worker.js';

const CANONICAL_REDIRECT_HOSTS = new Set(['www.homework-kid.online']);
const CANONICAL_ORIGIN = 'https://homework-kid.online';

interface ScheduledEnv {
  CRON_SECRET?: string;
  APP_ORIGIN?: string;
}

// Canonical-host 301 for SEO: the www host 301s to the apex so search
// engines index a single host. The allowlist (not "everything but the
// apex") is what makes the redirect production-only: any other hostname —
// staging, version previews, platform preview aliases — is served locally
// instead of being redirected to production.

export default {
  fetch: (request: Request, env: Record<string, unknown>, ctx: ExecutionContext) => {
    // www -> apex 301 (path + query preserved), production-only by design.
    // The redirect fires ONLY for the www hostname; the apex, the staging
    // host, wrangler version-preview aliases and platform preview
    // deployments all fall through to the handler and serve their own
    // responses — a preview version can never 301 its pages off-origin to
    // production (report_deploy change_preview_redirect). Workers routes
    // bypass Page Rules, so the redirect must live here.
    const url = new URL(request.url);
    if (url.protocol === 'https:' && CANONICAL_REDIRECT_HOSTS.has(url.hostname)) {
      return Response.redirect(`${CANONICAL_ORIGIN}${url.pathname}${url.search}`, 301);
    }
    return handler.fetch(request, env, ctx);
  },

  async scheduled(controller: { cron?: string }, env: ScheduledEnv, ctx: { waitUntil: (p: Promise<unknown>) => void }) {
    console.log(`[cron ${controller.cron ?? ''}] scheduled handler entered`);
    const secret = env.CRON_SECRET;
    if (!secret) { console.log('[cron] no CRON_SECRET — aborting'); return; }
    const origin = env.APP_ORIGIN ?? 'https://homework-kid.online';
    // Sunday 15:00 PT copy-week; every day: cycle-switch reconciliation (design/14)
    const jobs = [
      ['copy-week', `${origin}/api/internal/copy-week-cron`],
      ['switch-reconcile', `${origin}/api/internal/switch-reconcile`],
    ] as const;
    ctx.waitUntil(
      Promise.all(
        jobs.map(async ([job, url]) => {
          const t0 = Date.now();
          try {
            const res = await handler.fetch(new Request(url, { headers: { authorization: `Bearer ${secret}` } }), env as unknown as Record<string, unknown>, ctx as unknown as ExecutionContext);
            const body = await res.text().catch(() => '');
            console.log(`[cron ${controller.cron ?? ''}] ${job} status=${res.status} ${body}`);
            return [job, `status=${res.status} ${body.slice(0, 500)}`, Date.now() - t0] as const;
          } catch (e) {
            console.log(`[cron ${controller.cron ?? ''}] ${job} ERROR ${String(e)}`);
            return [job, `ERROR ${String(e).slice(0, 500)}`, Date.now() - t0] as const;
          }
        }),
      ).then(async (results) => {
        // persist an audit row per job (money-related crons must be verifiable)
        try {
          const db = (env as { DB?: D1Database }).DB ?? null;
          if (db) {
            const now = new Date().toISOString();
            for (const [job, outcome, ms] of results) {
              await db
                .prepare('INSERT INTO cron_run (job, ran_at, outcome, duration_ms) VALUES (?1, ?2, ?3, ?4)')
                .bind(job, now, outcome, ms)
                .run()
                .catch(() => {});
            }
          }
        } catch { /* logging must never break the cron */ }
      }),
    );
  },
} as ExportedHandler<ScheduledEnv>;
