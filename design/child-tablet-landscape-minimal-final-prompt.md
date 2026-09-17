Create the final minimal independent Child Space app for landscape iPad and Android tablets only: iPad 1180×820 and Android tablet 1280×800. Full-height application viewport, no portrait/phone layout, no long page, no design board.

The child needs only to understand what to do, finish schoolwork, see progress, and understand the current parent-set reward. Keep the UI calm and sparse. No marketing, pricing, trial, signup, login, checkout, billing, upgrade, analytics, ads, LMS, chores, AI, uploads, engineering notes, or design annotations.

HEADER:
- child nickname `Elena` only; no avatar, grade, age, family name, or email
- small lock icon + `Child space` only
- exactly two child navigation items: `This week's work` and `Rewards`; no Home tab because the default view is the work view
- one `Leave child space` control on the right; return to `/child/access`
- no points, sync status, date, period label, or parent explanation in header

MAIN:
- full remaining viewport, 60/40 landscape columns, 24–32px tablet padding
- only the left task list may locally scroll; no page-level scroll or horizontal overflow

LEFT: `This week's schoolwork` and `3 of 5 completed`.
Show exactly five touch-friendly cards, each containing only subject, title, due information, status icon/text, and points:
1. Fractions worksheet — Math — Due Wednesday — Completed — +15 pts earned
2. Read Chapter 4 (Bridge to Terabithia) — ELA / Reading — Completed — +10 pts earned
3. Science Plant Cell diagram — Science — Due today at 5:00 PM — Completed — +20 pts earned; expanded detail
4. State Symbols & Capital Research — Social Studies — Due Friday 3:30 PM — Scheduled — +15 pts
5. Vocabulary review — ELA — Due Friday — Scheduled — +10 pts

For the expanded Science detail, show only the short parent instruction and one compact confirmation line: `Completed — +20 pts earned.` Do not show parent review pending, submitted for review, selected, duplicate point warnings, or any task approval language. The main task workflow is child completion; parent approval belongs only to reward redemption and is not repeated on task cards.

RIGHT:
- one `Weekly progress` card with only `60% completed`, a 60% progress bar, and `45 pts toward rewards`. Do not repeat `3 of 5`, confirmed/pending breakdowns, current period, on track, or explanatory labels.
- one compact reward card with only `Friday Movie Night`, `45 / 70 pts`, `Need 25 more pts`, and `Your parent approves rewards.` No second reward button or long description. The header Rewards item is the only rewards navigation.

CONSISTENCY:
- exactly 3 completed tasks: Fractions +15, Read Chapter 4 +10, Science +20 = 45 pts
- exactly 2 scheduled tasks
- `3 of 5 completed`, `60% completed`, `45 pts toward rewards`, and `45 / 70 pts` all refer to the same confirmed current balance
- do not use the word `available` for points; it is ambiguous

ACCESSIBILITY:
- minimum 48px touch targets and visible focus states
- statuses use text + icon + border, not color alone
- readable tablet typography
- use empty space for breathing room, not extra labels
