Final data-consistency correction for the landscape-only tablet Child Space app. Keep the same full-height iPad/Android landscape layout, no portrait deliverable, no marketing or design-board content.

Target viewports: iPad landscape 1180×820 and Android tablet landscape 1280×800. Full viewport app shell, 64px header, 60/40 two-column workspace, task list is the only local scroll area; no page-level horizontal overflow.

Use exactly five tasks and make the visible statuses match `3 of 5 completed` and `60% completed`:
1. Fractions worksheet — Math — Completed — +15 pts earned.
2. Read Chapter 4 (Bridge to Terabithia) — ELA/Reading — Completed — +10 pts earned.
3. Science Plant Cell diagram — Science — Completed / parent review pending — +20 pts pending review. Keep this selected with its assignment instructions visible, but replace `Mark as complete` with a clear disabled/confirmed state such as `Submitted for parent review` and note that points are awarded after parent review.
4. State Symbols & Capital Research — Social Studies — Scheduled — +15 pts.
5. Vocabulary review — ELA — Scheduled — +10 pts.

Progress must be consistent everywhere:
- `3 of 5 tasks completed`
- `60% completed`
- `3 completed tasks`
- `+45 pts earned` if all three completed points are counted, or explicitly distinguish `+25 pts confirmed` and `+20 pts pending review`; do not show `2 completed tasks`.
- Current balance `45 pts` and family goal `45 / 70 pts` may remain, but do not imply pending points are already in the balance.

Keep the child-only header: Elena, Grade 5, Parent-created child space, Home, This week's work, Rewards, 45 pts, Leave child space. Remove sync/debug status text. Keep task statuses expressed by text + icons + borders, minimum 48px touch targets, and readable tablet type. No task editing/deletion, answers, uploads, billing, signup, trial, parent dashboard, analytics, ads, or engineering annotations.

Ensure the five task cards are available in the left local scroll region without changing the viewport shell; the screenshot may show the list's scroll affordance, but the layout must not be clipped by the page itself.