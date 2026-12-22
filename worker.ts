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

// Canonical host for SEO: the apex. Production-only canonicalization: only
// the known production alias host (www) 301s to apex so search engines
// index a single host. Every other host — *.workers.dev (staging QA) and
// any Shipsite change-preview alias on any domain — is exempt and serves
// its own pages directly, so a preview version never bounces off its own
// origin to production (change_preview_redirect).
const CANONICAL_ORIGIN = 'https://homework-kid.online';
const APEX_HOST = 'homework-kid.online';

export default {
  fetch: (request: Request, env: Record<string, unknown>, ctx: ExecutionContext) => {
    // Host canonicalization (path + query preserved). Workers routes bypass
    // Page Rules, so the redirect must live here.
    const url = new URL(request.url);
    // The apex and every *.workers.dev host (staging QA + Shipsite chg-*
    // change previews) serve their own pages: no redirect.
    if (url.hostname === APEX_HOST || url.hostname.endsWith('.workers.dev')) {
      return handler.fetch(request, env, ctx);
    }
    // Production-only canonical 301: exactly www -> apex. Wildcard subdomain
    // matching here is what sent the uploaded change-preview alias off its
    // own origin to production; a preview must always serve its own pages.
    // HTTPS only: as before, plain-HTTP requests are never redirected by the
    // worker, and every non-www host falls through to the handler.
    if (url.protocol === 'https:' && url.hostname === 'www.homework-kid.online') {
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
