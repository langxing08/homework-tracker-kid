Create the final independent Child Space product UI as a single realistic tablet-landscape application screen, not a storyboard, not a webpage screenshot, and not a design-review board.

Target only landscape tablet browsers:
- iPad landscape reference: 1180 × 820 CSS px (4:3 family), safe-area aware.
- Android tablet landscape reference: 1280 × 800 CSS px (16:10 family).
- The design must fluidly adapt between these two landscape ratios. Do not design portrait, phone, or desktop marketing layouts.

Use the Homework Tracker warm family productivity system: cream canvas, deep teal app shell, terracotta action, warm gold points, Newsreader headings, DM Sans UI. Child experience must be calmer and simpler than the parent dashboard. No marketing, pricing, trial, signup, parent login, checkout, billing, upgrade, footer links, analytics, advertising, school LMS, chores, AI, uploads, or game-like badges.

Design a believable single-screen `/child/home` / `/child/tasks` experience that fills the tablet viewport without excessive outer margins or a tall scrolling page:
- compact 64px app header, with Elena nickname/avatar, "Parent-created child space", child-only navigation: Home, This week's work, Rewards, and a secondary Leave child space control.
- below header, a balanced two-column application workspace that fits within the viewport: left 60% weekly schoolwork; right 40% progress and one reward summary. No large empty canvas.
- left: title "This week's schoolwork", `3 of 5 tasks completed`, four touch-friendly rows/cards. Use: Fractions worksheet (+15 pts, Completed); Read Chapter 4 (+10 pts, Completed); Science Plant Cell diagram (+20 pts, In progress, selected); one Scheduled task. Show subject, due time, status icon plus status text. Keep cards compact but readable.
- selected Science detail should be a contained right-side detail panel or inline expansion with short parent-provided instructions and one prominent 48px+ `Mark as complete` button. Include a quiet "Parent reviews completed work" note. No edit/delete/answer controls.
- right: progress card with `60% completed`, `45 pts`, compact progress bar; reward card "Friday Movie Night", `45 / 70 pts`, `Need 25 more pts`, and "Ask your parent to approve reward requests." No reward creation.
- if an offline/save-failed state is shown, make it a compact realistic status strip: "We couldn't save that yet" + Retry; never claim points were earned.

Responsive behavior must be evident in the design:
- 1180×820: two columns, generous touch targets, no horizontal overflow.
- 1280×800: same information hierarchy with slightly wider task/detail columns, no scaling down to phone UI.
- Do not include route numbers, screen switchers, design annotations, handoff notes, or implementation checklists in the visible app. The output should look ready for a child to use on a landscape tablet.
- Make every actionable target at least 48px and show visible keyboard focus states in the implementation notes outside the app only if needed.
