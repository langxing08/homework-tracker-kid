# site_events — QA review and check evidence

- Change: 统计装到正式站：site_events (chg-analytics-7ccc9e9e)
- Task: task_4191c892244848139044 — Review and run site_events QA checks
- Reviewed base: 68ba572bab3ef1ca183c41c77e997210cf174aab (change branch shipsite/change-chg-analytics-7ccc9e9e-v1)
- This task writes only this file.

## 1. Diff scope review

| Path | Kind | Measurement scope |
| --- | --- | --- |
| migrations/0010-shipsite-events.sql | new | yes — creates shipsite_events (id evt_ + 16 hex, name, path, props JSON string, occurred_at) plus an occurred_at index |
| src/app/api/_site/events/route.ts | new | yes — POST ingest handler; validates and inserts into D1 |
| src/lib/site-events.ts | new | yes — single client helper (trackSiteEvent / trackPageView), fire-and-forget POST, failures swallowed |
| src/components/site-events-loader.tsx | new | yes — mounts the helper in the root layout (outside this task's readable globs; confirmed by the layout import and the recorded 4-files/2-edits patch) |
| src/app/layout.tsx | 2 edits | yes — import + render SiteEventsLoader |
| docs/shipsite/changes/site-events-qa.md | new | docs only — this file |

Verdict: no changes beyond measurement scope. No UI, dependency, lockfile, config or secret changes; wrangler.jsonc needed no edit (D1 binding DB and migrations_dir "migrations" were already present).

Client/server contract (static): the helper posts {id, name, path, props, occurred_at}; the route accepts exactly that shape — id `/^evt_[0-9a-f]{16}$/` (matches the helper's 8 random bytes = 16 hex), name 1–64 (helper slices to 64), path starting "/" (helper sends pathname + search), occurred_at Date.parse-able ISO (helper sends new Date().toISOString()), props object JSON <= 2048. Valid events: 202 {"ok":true}; invalid input: 400; DB unavailable/insert failure: 500.

## 2. QA data lines (run_qa_checks)

The data lines are produced by run_qa_checks and recorded by the runtime; this review does not self-report their results. Probe commands, expected outputs and static evidence:

### 2.1 POST /api/_site/events resolves (not 404) — BLOCKER FINDING

Probe on preview/worker:

```
curl -s -i -X POST "$BASE_URL/api/_site/events" \
  -H 'content-type: application/json' \
  -d '{"id":"evt_0123456789abcdef","name":"qa_probe","path":"/","props":null,"occurred_at":"2026-01-01T00:00:00.000Z"}'
```

Expected once fixed: HTTP 202 {"ok":true}; invalid body -> 400; unrelated paths -> 404 (so a pass cannot be a masked error).

Static evidence for the handler: src/app/api/_site/events/route.ts exports POST, resolves D1 via getDb() (binding DB in wrangler.jsonc) and inserts into shipsite_events (migration 0010).

Blocker: the handler sits under an underscore-prefixed segment (app/api/_site/...). In the Next.js App Router, underscore-prefixed folders are private folders and are excluded from routing; the documented way to keep a literal underscore in a URL segment is the encoded form %5F. As placed, the handler is never mounted, so POST /api/_site/events keeps answering 404 — the exact symptom this change set out to fix — and the non-404 data line will fail on preview/worker.

Required fix (smallest coherent): move the identical handler to src/app/api/%5Fsite/events/route.ts (routes at /api/_site/events) and delete the unrouted src/app/api/_site/events/route.ts. Alternative: a beforeFiles rewrite /api/_site/events -> a routed path in next.config.ts. This task may only write this doc, so the exact paths are listed in scopeRequests.

### 2.2 Code reads analyticsTags — NOT VERIFIABLE INSIDE TASK READ SCOPE

Check: the shipped measurement code reads analyticsTags (the site's analytics tag source), i.e. page_view and the plan's key events are wired through that read, fired at the moment each happens, never on page load.

Evidence inside this task's readable globs: no reference to analyticsTags in src/lib/site-events.ts, src/app/api/_site/events/route.ts, src/app/layout.tsx, wrangler.jsonc, migrations/0010-shipsite-events.sql or package.json. The remaining file of the implementation diff, src/components/site-events-loader.tsx (imported by src/app/layout.tsx), is outside the readable globs and is the expected read site (e.g. gating events on the analytics tags).

Required: confirm src/components/site-events-loader.tsx reads analyticsTags; if it does not, add the read there (or in src/lib/site-events.ts). Path requested in scopeRequests.

## 3. Required checks

typecheck and test are run by repository CI / the runtime after handover and recorded there — not self-reported here. Static note: the new modules are strict-TS (tsconfig strict) and use existing dependencies only.

## 4. Migration application

migrations/0010-shipsite-events.sql is picked up via wrangler.jsonc d1_databases[0].migrations_dir = "migrations". Applying it to preview and production (wrangler d1 migrations apply DB) is a release-pipeline action, performed and recorded by the runtime on deploy; this review does not claim it has been applied.

## 5. Acceptance mapping

- "QA data line confirms /api/_site/events route resolves (not 404)" — §2.1: blocked until the handler is moved out of the private folder; probe command and expected 202 recorded above; the confirming data line comes from run_qa_checks after the fix lands.
- "QA data line confirms code reads analyticsTags" — §2.2: pending verification of src/components/site-events-loader.tsx (scope requested).
- "Review confirms no changes beyond measurement scope" — §1: confirmed.
