# Homework Tracker — 05-copy → Visual Design Handoff

## Current conclusion

- Stage: `05-copy`
- Status: `[DONE]`
- Next agent: 视觉设计与页面生成
- Source copy: `/root/projects/homework-tracker-for-kids/landing-page-copy-v1.md`
- Product brief: `/root/projects/homework-tracker-for-kids/homework-tracker-for-kids-prd-brief.md`
- Legal handoff: `/root/projects/homework-tracker-for-kids/homework-tracker-for-kids-mvp-legal-handoff.md`
- Domain: `homework-kid.online`

The copy structure, SEO package, conversion events, pricing presentation, parent/child boundary, and compliance copy rules are ready for visual design. Payment implementation and QA are downstream gates; they do not block completion of the copy stage, but the visual and frontend output must preserve the conditions below.

## Approved positioning

Homework Tracker is a parent-facing, browser-based homework and reward management tool for families.

- Parents are the registrants, buyers, and account holders.
- Children use a limited area inside the parent account; no family creation step exists.
- Children cannot create independent accounts or manage billing.
- Parents use phones and computers; children primarily use an iPad browser.
- The product manages school homework and parent-assigned learning tasks, not chores or daily routines.

## Page scope

Design and generate the homepage at `/` first.

Homepage sections, in order:

1. Header/navigation
2. Hero
3. Problem
4. Value proposition
5. How it works
6. Feature details
7. Parent control and privacy boundary
8. Pricing
9. FAQ
10. Final CTA
11. Footer

Later SEO pages are not part of this visual handoff unless separately requested:

- `/online-homework-tracker`
- `/homework-tracker-for-parents`
- `/kids-homework-planner`
- `/homework-checklist`
- `/homework-reward-chart`

## Copy source of truth

Use the exact content blocks in `landing-page-copy-v1.md`. Do not rewrite product claims, add unsupported proof, or invent features while implementing the design.

## Visual design requirements

- Audience: busy parents; tone should be clear, warm, practical, and trustworthy, not childish.
- Make the parent the visual and verbal decision-maker.
- Do not make the child UI look like an independent account or public social product.
- Use a calm family/productivity visual language rather than a classroom LMS, chore chart, game, or baby-focused style.
- Show the browser-first experience: parent phone/computer and child iPad where useful.
- Use real product screenshots only if provided. If no screenshots are available, use neutral interface mockups clearly presented as product UI; do not label them as customer proof.
- Do not use fake customer logos, testimonials, ratings, user counts, percentage improvements, badges, or “trusted by” claims.
- Keep primary CTA visually dominant and repeat it after the value, how-it-works, pricing, and final CTA sections.
- Preserve readable text hierarchy and sufficient space for SEO copy; do not replace required copy with text embedded only in images.
- Ensure mobile layout is first-class and touch targets are appropriate.
- Do not load or visually suggest analytics, session recording, advertising, or tracking in the child area.

## Required pricing presentation

### Basic

- `$9.90/month` or `$99/year`
- Up to 2 children
- Weekly homework and class tasks
- Parent dashboard
- Child browser space
- Points and parent-set rewards
- Current week and up to 4 weeks of history

### Plus

- `$19.90/month` or `$199/year`
- Up to 5 children
- Everything in Basic
- Up to 20 task templates
- History for the current subscription period

Pricing UI must show:

- Prices exclude applicable taxes; taxes appear at checkout.
- The 7-day free period does not automatically charge the user.
- A paid plan renews automatically after the user actively purchases it.
- Renewal amount, billing period, next billing date, and cancellation method are shown at checkout.
- Refund eligibility, processing fees, timing, and exceptions follow the Refund Policy and PayPal rules.

Do not show “7-day money-back guarantee”, “full refund”, “free forever”, “unlimited children”, or a fixed refund percentage.

## Required compliance copy

Keep these ideas visible but concise:

- `Parent account required`
- `Parent-created child access`
- `Children cannot create independent accounts`
- Footer links: `/privacy`, `/terms`, `/refunds`, `/cookies`
- Support: `support@homework-kid.online`
- Privacy: `privacy@homework-kid.online`
- Billing: `billing@homework-kid.online`

Do not claim:

- `COPPA compliant`
- `Globally compliant`
- `100% safe`
- `We collect no child-related data`
- `PayPal approved` or `officially certified`

Do not advertise these as available:

- Reminders or notification emails
- Printing or PDF export
- Google Classroom or school integrations
- AI homework answers or writing
- Native iOS/Android apps
- Chore or daily habit tracking

## SEO requirements

Homepage:

- Primary keyword: `homework tracker`
- Secondary keyword: `online homework tracker`
- Supporting terms: `homework tracker for parents`, `kids homework planner`, `homework reward chart`
- H1: `Make the week’s schoolwork clear for everyone.`
- Preserve the title, meta description, headings, FAQ copy, and semantic terms from `landing-page-copy-v1.md`.
- Do not claim keyword volume, difficulty, CPC, rankings, or conversion data.

## Conversion requirements

Primary CTA:

`Start your 7-day free period`

Secondary CTA:

`See how it works`

Login CTA:

`Continue with Google`

Recommended conversion event names are listed in the source copy file. Do not send child data, task text, workspace IDs, child IDs, emails, Google subject IDs, PINs, access tokens, or redemption notes to analytics tools.

## Frontend handoff constraints

The visual agent should pass these implementation requirements to frontend, not implement or certify them:

- The free period must not auto-charge.
- Paid automatic renewal requires explicit, unchecked affirmative consent before payment.
- The server must verify PayPal payment/subscription state before granting paid access.
- PayPal webhook signatures must be verified and events handled idempotently.
- Support active, failed, suspended, canceled, refunded, and disputed states.
- Provide online cancellation before the next billing date.
- Send a confirmation email with price, billing cycle, renewal terms, cancellation method, and policy links.

These are downstream implementation and QA requirements, not visual-design acceptance criteria.

## Visual agent start prompt

```text
You are the visual design and page-generation agent for Homework Tracker.

Read these files first:
1. /root/projects/homework-tracker-for-kids/landing-page-copy-v1.md
2. /root/projects/homework-tracker-for-kids/05-copy-to-visual-design-handoff.md
3. /root/projects/homework-tracker-for-kids/homework-tracker-for-kids-prd-brief.md
4. /root/projects/homework-tracker-for-kids/homework-tracker-for-kids-mvp-legal-handoff.md

Create the homepage at / for https://homework-kid.online using the approved copy as the source of truth.

Design for busy parents. Use a clear, warm, practical, trustworthy style; do not make the product childish, game-like, classroom-LMS-like, or a chore tracker. Make parents the primary user and buyer. Show the browser-first flow: parent phone/computer and child iPad. Children use only a parent-controlled limited area and cannot register independently.

Build these sections: header, hero, problem, value proposition, how it works, features, parent-control/privacy boundary, pricing, FAQ, final CTA, and footer.

Preserve exact SEO and compliance content from landing-page-copy-v1.md. Do not invent testimonials, logos, metrics, certifications, product features, integrations, or security claims. Do not advertise reminders, printing, PDF export, school integrations, AI homework help, native apps, chores, or daily routines.

Pricing must show Basic ($9.90/month or $99/year, up to 2 children) and Plus ($19.90/month or $199/year, up to 5 children). Show that the 7-day free period does not automatically charge the user. Paid plans are designed to renew automatically after active purchase; show renewal amount, billing period, next billing date, cancellation method, taxes, and refund-policy links at checkout. Do not promise full refunds or fixed refund percentages.

Include footer links to /privacy, /terms, /refunds, and /cookies, plus the three approved contact addresses. Ensure responsive mobile layout, accessible contrast, keyboard navigation, touch-friendly controls, semantic headings, and sufficient space for SEO copy. Return the generated page, design rationale, responsive states, asset list, and a short handoff to frontend.
```

## Acceptance checklist for visual stage

- [ ] Homepage sections match the approved structure.
- [ ] Parent is clearly the buyer and controller.
- [ ] Child access is shown as parent-controlled and limited; no family creation step appears anywhere.
- [ ] No unsupported proof or claims appear.
- [ ] Pricing and renewal language matches this handoff.
- [ ] Refund language does not promise full refund or a fixed percentage.
- [ ] Footer contains all four legal links and approved contact addresses.
- [ ] SEO title/meta/H1/heading structure is preserved.
- [ ] Mobile and desktop layouts are specified.
- [ ] Accessibility and touch requirements are addressed.
- [ ] Payment QA items are handed to frontend/QA rather than marked visually complete.

## Handoff status

`[DONE]` — 05-copy deliverables are ready for the visual design and page-generation agent. Downstream implementation and launch gates remain open.
