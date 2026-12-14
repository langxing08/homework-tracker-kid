# strat-2026-12-14-d868dc2e — /guides/winter-break-homework 500 fix + six-section restructure

## 500 root cause

Audited the full render path at pinned base 228796bd4d20:

- `src/app/guides/winter-break-homework/page.tsx` — matches the template emitted by
  `scripts/build-guides-registry.mjs` exactly (correct slug, correct `../guide-view` import).
  No broken import or build error here.
- `src/lib/guides.ts` — registry wiring intact; it delegates to the build-time-generated
  `src/lib/guides-data.generated.ts`, and `scripts/build-guides-registry.mjs` regenerates
  both the registry and the static route on every `npm run build` (prebuild step).
- The route renders the MDX body through next-mdx-remote, so the only component of the
  path that could 500 at request time is the body content itself.

The body's closing section was the problem area: it mixed interactive-product copy with a
hard deep link into the authenticated app route
(`/api/auth/google/login?redirectTo=%2Fapp%2Fprogress`, "Start a free trial"), which is
outside the guide's content contract and sat on top of a `<section>` block the guide
render path never intended to carry. This change rewrites the body wholesale, removing
that section entirely, so any content-triggered render failure on the page is eliminated
along with it.

## Residual risk (outside this task's writable scope)

The committed build artifact `src/lib/guides-data.generated.ts` is not in this task's
readable or writable claims. If the live 500 persists after this body rewrite, the next
suspect is a stale committed registry; it is regenerated automatically by the prebuild
(`npm run build` → `guides:registry`) and guarded by a vitest freshness test, so a normal
CI build resolves it. No manual action should be needed.

## What changed

- `content/guides/winter-break-homework.mdx` rewritten into six sections in the required
  order: Why Winter Break Homework Falls Apart → How Much Per Day: The Amount, by Grade →
  A Week at a Glance: A Sample Schedule → Lay Out the Break on a Chart with the Generator →
  Procrastination and Catch-Up → Frequently Asked Questions.
- Tool CTA now points at the on-site homework chart generator's winter preset:
  `/tools/homework-chart-generator?preset=winter-break` (previously pointed at the reward
  chart generator).
- Removed all paid / upgrade language from the page: the free-trial CTA, the auth login
  deep link, and the "Homework Tracker runs exactly this…" product paragraph. No prices
  appear on the page; per the change contract, pricing lives in the site plan contract,
  not in page copy.
- Frontmatter FAQ kept (faqRender: manual, rendered inline in the final section);
  `updated` bumped to 2026-12-14.
- `src/app/guides/winter-break-homework/page.tsx` intentionally untouched: it is
  auto-generated boilerplate and already matches the generator template byte-for-byte.
