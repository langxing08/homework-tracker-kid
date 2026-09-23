# Owner Product Principles (Dennis Dong)

> Confirmed by owner 2026-09-23 after Phases 1–6 + PayPal sandbox E2E. Apply to ALL product decisions on this and future products.

## 1. Monetization first — but no gouging
- 超限后重要的不是告诉用户"不可以"，而是优先引导升级付费。用户对错不重要，重要的是用户付费、多付费。
- **Every** limit / 403 / 429 touchpoint leads with an Upgrade CTA (→ /#pricing).
- BUT: the CTA appears only at the **moment of need** (dialog on click) — never persistent nagging banners ("天天看着烦不烦").
- Users beyond the top tier (plus full) get a **human email channel** (plain-text support@homework-kid.online, no button/link) — heavy users are upsold personally, not by a pricier auto-tier.

## 2. Money = zero tolerance
- "涉及到钱的事必须重视": exhaustive, auditable test coverage; owner asks for full matrices and self-audits.
- Disclose honestly what was NOT tested. No silent no-op error paths on money flows (e.g. the daily-limit 429 that used to vanish silently).

## 3. Argue to clarity, then owner decides
- Owner will push back repeatedly ("我还是不满意", "你动动脑子") until the model is first-principles correct. Slow decisions fine; wrong ones not. Don't ship a compromise the owner hasn't accepted (see: refund policy shelved, not half-implemented).

## 4. Light aesthetic
- Plain text over buttons/components whenever possible (QR → plain link; mailto button → plain-text email).
- Delete anything without pull. No heavy UI for rare actions.

## 5. The tension rule (how 1 and 4 coexist)
- Upgrade prompts **swim with the current**: appear when the user wants something (adding a child, hitting daily limit while saving a task).
- Never **against** the current: no idle banners, no permanent "you're at your limit" text.
