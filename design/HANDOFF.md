# Homework Tracker Homepage — Final Design Handoff

## Status
[DONE] — final desktop and mobile visual prototypes were corrected, rendered, and verified.

## Final artifacts
- `design/out/homepage-desktop-final.html`
- `design/out/homepage-mobile-final.html`
- `design/out/homepage-desktop-final-hq.png` — 2880 × 15554
- `design/out/homepage-mobile-final-hq.png` — 780 × 16200

## Verified
- Hero contains the parent-facing marketing CTA; the Parent Dashboard mockup contains no marketing CTA.
- Exactly one Pricing section exists on each page.
- Exactly one Basic checkout route and one Plus checkout route exist on each page.
- Basic: `/checkout?plan=basic`; Plus: `/checkout?plan=plus`.
- Dashboard progress is consistent: `3 of 5 tasks completed`, `60% Completed`, and a 60% progress bar.
- Dashboard points are consistent: `+15 pts`, `+10 pts`, `+20 pts`, and `Family points: 45 / 70`.
- Trial wording is `7-day free trial`; no `free period` or `free trial period` remains.
- Unsupported compliance/security claims were removed.
- SEO title and approved meta description are present.
- COPPA FAQ uses the cautious non-claim answer.
- Parent support is desktop/phone browser; child support is iPad/Android tablet browser.
- Mobile viewport render: 390px; document width 390px; body width 388px; no horizontal overflow detected.
- Mobile sticky CTA is outside the dashboard and hidden while Hero or Pricing is visible.
- No `href="#"` remains.

## Front-end agent requirements
- Treat these HTML files as visual references, not production code.
- Implement a real responsive layout: the 390px mobile composition must not remain fixed at iPad/Android tablet widths. Add tablet breakpoints for child browser use and verify portrait/landscape layouts.
- Preserve the exact CTA semantics: `/login` is for existing parent accounts; `/signup` starts the parent trial; child access is parent-created and never an independent signup flow.
- Keep the Dashboard mockup free of marketing CTAs. Keep the Mobile sticky CTA outside the Dashboard and prevent it from covering content.
- Preserve one Pricing section, one Basic route, one Plus route, exact SEO metadata, FAQ collapsed by default, visible keyboard focus, and 44px touch targets.

## Production gate
These are high-fidelity visual prototypes, not a production-ready payment/authentication implementation. Real `/signup`, `/login`, `/checkout`, PayPal subscription, cancellation, refund, webhook, entitlement synchronization, legal-page publication, and email QA remain separate implementation gates.
