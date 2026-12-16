# /guides 500s — runtime root cause and fix

Change: chg_add592caad3f43eb9d9d · Task: task_884c904d4b56474ea0d5 · Base commit: 18fd4b03a24d

## Symptom (15:22 UTC production retest)

- The five previously broken guides still returned HTTP 500:
  /guides/homework-chart, /guides/homework-by-age,
  /guides/homework-assignment-tracker, /guides/homework-tracker,
  /guides/adhd-homework-guide.
- Guides that had been working (child-refuses-to-do-homework,
  homework-contract, after-school-homework-routine) also began returning 500
  on cache-miss re-render.
- The homepage / kept returning 200.

## Diagnosis, in the order the hypotheses were checked

1. **Which guides.ts path runs in the deployed bundle?** `src/lib/guides.ts`
   statically imports `./guides-data.generated`. That module is committed to
   the repo and guarded by a vitest freshness test (regenerate, then byte
   compare), so the Worker bundle ships the full registry no matter which
   build command ran. The runtime merge in guides.ts only substitutes an
   entry when its body/faq are unusable; with the committed registry every
   entry is usable, so `AFFECTED_GUIDE_DATA` is inert in production.
   Conclusion: the committed fallback could not change production behavior
   because the data it guards was already being served correctly.
2. **Any node:fs / process reads on the guide path?** None. guides.ts and the
   per-slug route files resolve all data via static imports; nothing reads
   the filesystem at runtime. scripts/build-guides-registry.mjs runs only at
   authoring/CI time and is not part of any request path.
3. **Are broken guides' route files different from working ones?** No — every
   per-slug page.tsx is generated from one template and differs only in the
   slug constant.
4. **What differs at runtime between the 200 pages and the 500 pages?**
   Exactly one thing: guide article pages render their body through
   next-mdx-remote/rsc's `compileMDX` (+ remark-gfm). The homepage and the
   /guides hub render pure React from the same committed metadata and were
   healthy throughout.

## Root cause

Guide pages are rendered at request time on the Cloudflare worker, and that
render path executed MDX compilation in workerd, which fails.

- `src/app/layout.tsx` exports `dynamic = 'force-dynamic'` (analytics tags
  are read from D1 per request). Next.js segment config propagates to every
  route, so /guides/* pages have no build-time-prerendered HTML to fall back
  on: each request — and certainly every cache-miss re-render — executes the
  render path on the worker.
- `open-next.config.ts` has documented the consequence since the first
  incident: "Without it the worker finds no cached HTML for /guides/*, falls
  back to on-demand render, and runtime compileMDX (next-mdx-remote) fails in
  workerd → 500s."
- That mechanism explains the full production signature: the five newest
  guides never had cached HTML and always hit the broken path; the three
  older guides worked only while an earlier build's cached HTML served them,
  and began failing once their requests reached the runtime render path; the
  homepage never compiles MDX and kept working.
- It also explains why the previous change was ineffective: it fixed data
  availability (committed AFFECTED_GUIDE_DATA for five slugs), but data was
  never the failing stage.

Honest caveat: this task runs against the repository snapshot and cannot read
Workers Logs, so the exact workerd exception text for compileMDX is not
quoted here. The failure stage is pinned by (a) the open-next.config.ts
documentation written from the first incident, (b) the 200-vs-500 split
matching "renders MDX" vs "doesn't", and (c) the spread to guides whose data
was always present. A Workers Logs query for the /guides/* routes should show
the compile-time error and confirm the symbol.

## Fix applied

1. `src/app/guides/guide-view.tsx` — removed next-mdx-remote from the request
   path entirely. Guide bodies are committed strings statically bundled via
   `src/lib/guides.ts`; `renderGuideBody()` now renders them with a
   self-contained markdown renderer covering the exact feature set the
   content files use: paragraphs, # headings, `-`/`1.` lists, GFM tables,
   fenced code blocks, blockquotes, **bold**, *italic*, `code`, links and
   images, the `<section>`/`<div>` wrappers, and the `<SemesterCountdown />`
   client island. No runtime MDX compilation, no Node APIs, no publish-time
   generation step — the same committed data path serves every guide,
   including the five broken slugs, on any cache miss.
2. `src/lib/guides.ts` — runtime behavior unchanged; header documentation
   corrected to the real root cause and to the data contract:
   guides-data.generated.ts is a committed module, statically imported and
   inlined into the Worker bundle at build time (no runtime fs, no
   publish-time regeneration requirement). AFFECTED_GUIDE_DATA is retained as
   belt-and-braces for the five incident slugs, pinned to the MDX sources by
   vitest.
3. `src/lib/guides.test.ts` — added a source-level regression guard asserting
   guide-view.tsx never re-imports the runtime MDX compiler or fs; the
   existing per-slug tests continue to pin the served data path for the five
   broken slugs against content/guides/*.mdx.
4. `guide-template.tsx` / `guides-content.tsx` — unchanged: pure React over
   committed metadata, not part of the failing path, and the /guides hub
   never 500ed.

## Post-release verification checklist for Shipsite

- fetch_page each of the five slugs, plus child-refuses-to-do-homework,
  homework-contract, after-school-homework-routine, /guides and / — expect
  HTTP 200, a non-empty h1, and no noindex.
- Cache-miss behavior is now identical to cache-hit: the runtime render path
  no longer compiles MDX, so a cold isolate or evicted cache cannot reproduce
  the 500.
- Optional confirmation of the diagnosis: Workers Logs for /guides/* before
  this fix should show the MDX compile error during request rendering.

## Maintenance note

content/guides/*.mdx may only use the markdown feature set listed above
unless `parseInline`/`renderBlocks` in guide-view.tsx are extended; the
JSX-balance test in src/lib/guides.test.ts keeps the `<section>`/`<div>`
wrappers well-formed. Unhandled syntax degrades to plain paragraphs rather
than crashing a render.
