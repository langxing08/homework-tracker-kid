Create a revised final independent Child Space product UI as a single realistic tablet-landscape application screen, not a storyboard, webpage screenshot, or design-review board.

This revision responds to a key child usability goal: with as little scrolling as possible, a child should understand everything due today and immediately see unfinished work from earlier days this week. Make the first viewport a compact actionable overview; do not hide overdue unfinished work behind a second page or a bottom link.

TARGETS
- Only iPad landscape 1180×820 and Android tablet landscape 1280×800 CSS px.
- Full-height app shell, safe-area aware, no page-level scroll or horizontal overflow.
- Header 64px; two-column workspace roughly 60/40. Only the task list may scroll locally, and it should fit the key Today + Needs attention items in the first viewport.
- No portrait, phone, desktop marketing, parent dashboard, school LMS, signup, trial, billing, ads, analytics, uploads, AI, chores, or game badges.

CHILD-ONLY HEADER
- Left: Elena, lock icon + `Child space`.
- Main nav: `Work` selected, `Rewards`.
- Right: `Leave child space`.
- No grade, avatar initials, family name, header points, sync/debug copy, or parent explanations.

PRIMARY WORK VIEW — TODAY FIRST, LOW-SCROLL INFORMATION ARCHITECTURE
- Immediately below header, one compact segmented control: `Today` and `This week`; Today selected by default.
- Today heading: `Today` + `Thursday, Oct 24`.
- Put a clearly labeled `Needs attention` section directly under Today, before scheduled items. It must show unfinished work from earlier days this week with an amber/coral attention treatment, icon, and text — not color alone. Include:
  - `Homework` · `Math` · `Fractions worksheet` · `Due Wednesday` · `Not completed` · `+15 pts`
  - `Homework` · `ELA / Reading` · `Read Chapter 4` · `Due Wednesday` · `Not completed` · `+10 pts`
- Add a compact `Due today` section immediately after it, visible without page scroll:
  - `Homework` · `Science` · `Science Plant Cell diagram` · `Due today at 5:00 PM` · `Not completed` · `+20 pts`
  - `Class` · `Piano` · `Piano lesson` · `Today, 4:30–5:30 PM` · `Scheduled` · `+15 pts`; show clock icon and disabled `Available after class` action plus compact phrase `Check in after class`.
- The section order is intentional: unfinished earlier work first, then today’s work. Make it obvious that overdue/earlier unfinished tasks are not lost.
- Do not use a bottom `Tap this week` link. The segmented control is the only range switcher.

THIS WEEK STATE
- Implement a believable working click toggle in the HTML if possible. When `This week` is selected, show all five items grouped explicitly under `Wednesday`, `Today`, and `Friday`, with the same incomplete statuses as above and one Friday item:
  - `Parent practice` · `ELA` · `Vocabulary review` · `Due Friday` · `Scheduled` · `+10 pts`
- The weekly list is locally scrollable only. Preserve a sticky/visible `Needs attention` summary or section heading so the overdue items remain easy to find.

CARD SEMANTICS
- Every card shows type label, subject, title, due/scheduled time, status with icon and text, and points.
- Homework and Parent practice use a checkbox or `Mark complete` action; unfinished cards should have a minimum 48px target.
- Class completion is disabled until the configured end timestamp; before then it reads `Available after class`, never clickable-looking.
- Never rely on color alone. Use text, icons, borders, and clear headings.

RIGHT COLUMN — WEEKLY SCOPE
- Card title `Weekly progress`, subtitle `This week`.
- Because this revision intentionally displays more unfinished work, use consistent truthful numbers: exactly `0 of 5 done`, `0% completed`, and `0 pts toward rewards` if all five sample tasks are unfinished/scheduled in this state. If using a mixed-state illustration, explicitly show the count matching the visible statuses; never claim completed work that is not visible.
- Show compact breakdown: `0 Homework done · 1 Class scheduled · 1 Parent practice scheduled` only if it matches the visible state; otherwise use exact visible counts.
- One compact reward card: `Friday Movie Night`, `0 / 70 pts`, `Need 70 more pts`, `Your parent approves rewards.`
- Add a small, child-readable line near progress: `Start with Needs attention` (not an adult explanation).

VISUAL SYSTEM
- Warm cream `#FFF9F0`, white cards, deep friendly navy `#24324A`, slate `#5B687A`.
- Homework blue, Class violet, Parent practice coral-orange; attention amber/coral with readable label; completion teal only when completed.
- Newsreader headings, DM Sans UI, restrained shadows, sparse calm child-readable density.
- Visible focus states and minimum 48px touch targets.
- No route labels, annotations, handoff notes, design-board controls, duplicate controls, or engineering copy in the visible app.

IMPORTANT DATA/PRODUCT NOTE
This is a visual prototype showing a week where the earlier Wednesday work remains unfinished. Production must compute `Needs attention` from real due timestamps and completion state, keep past unfinished work surfaced until resolved, and server-confirm completion/points. Do not invent parent review, sync, or reward claims.
