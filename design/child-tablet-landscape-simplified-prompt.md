Create the final simplified independent Child Space UI for landscape iPad and Android tablet browsers only. This is a real child-facing product viewport, not a storyboard or design board.

Target viewports: iPad landscape 1180×820 and Android tablet landscape 1280×800. Full-height app shell, no portrait/phone layout, no page-level scrolling; only the task list may locally scroll.

Product rules: the child needs to see assigned schoolwork, open instructions, mark work complete, see progress/points, and view/request parent-created rewards. Remove every nonessential persistent element. No marketing, pricing, trial, signup, login, checkout, billing, upgrade, analytics, ads, LMS, chores, AI, uploads, design annotations, or engineering notes.

SIMPLIFIED HEADER:
- compact 64px header
- show only child nickname `Elena` and a small lock/child-space label `Child space`
- child-only navigation: `This week's work` and `Rewards`; do not include a redundant Home tab because the main screen is the weekly work view
- keep one clear `Leave child space` action at the far right; it returns to the child access screen
- remove avatar/initial, Grade 5, header points badge, sync status, and parent-created explanatory sentence

MAIN LANDSCAPE LAYOUT:
- balanced two-column workspace, approximately 60/40, filling the remaining viewport
- left: `This week's schoolwork` with one compact count `3 of 5 completed`; no extra instruction such as "Tap any task..."
- show exactly five touch-friendly task cards:
  1. Fractions worksheet — Math — Due Wednesday — Completed — +15 pts earned
  2. Read Chapter 4 (Bridge to Terabithia) — ELA / Reading — Completed — +10 pts earned
  3. Science Plant Cell diagram — Science — Due today at 5:00 PM — Completed, parent review pending — +20 pts pending review; selected and expanded
  4. State Symbols & Capital Research — Social Studies — Due Friday 3:30 PM — Scheduled — +15 pts
  5. Vocabulary review — ELA — Due Friday — Scheduled — +10 pts
- every card needs only: subject, title, due information, state text/icon, and points. Do not add decorative metadata.
- do not show `Selected` label; selection should be expressed by the border/expanded detail only
- selected Science detail contains only the short parent instruction, one disabled/confirmed `Submitted for parent review` state, and one concise note `Points are added after parent review.` Combine duplicate review explanations.

RIGHT COLUMN:
- `Weekly progress` card: show `60% completed`, progress bar, `+25 pts confirmed`, `+20 pts pending review`, and `45 pts current balance`. Do not repeat `3 of 5` here because it already appears on the left.
- `Friday Movie Night` reward card: show `45 / 70 pts` and `Need 25 more pts`; keep one short boundary note `Ask your parent to approve reward requests.`
- remove `Week of Oct 21`, long reward description, duplicate reward links/buttons, and any extra summary that does not help the child act.
- top navigation `Rewards` is the only route to the rewards page.

VISUAL/ACCESSIBILITY:
- no avatar or grade information; the child nickname is enough identity
- minimum 48px touch targets, readable tablet type, visible focus states
- status must use text/icon plus color, not color alone
- use empty space for breathing room, not extra labels
- never imply pending points are already in the current balance
