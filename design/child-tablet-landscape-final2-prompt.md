Final correction for the independent Child Space UI. Generate ONLY a polished landscape tablet application viewport, not a design board or long page.

Targets: iPad landscape 1180x820 (4:3 family) and Android tablet landscape 1280x800 (16:10 family). Fluidly fill the viewport. No portrait design, no phone design, no outer poster frame, no large empty bottom area, no document-style footer.

This is the child-facing authenticated product at `/child/home` / `/child/tasks`. Use warm cream, deep teal, terracotta, gold points, Newsreader headings, DM Sans UI. Child-only, calm, readable, touch-first.

Remove completely from the visible UI:
- route numbers or screen switcher
- design annotations, handoff notes, guardrail/spec panels
- bottom engineering/status footer
- marketing, pricing, trial, signup, login, checkout, billing, upgrade
- any parent dashboard controls

Application layout:
- full-height app shell with compact 64px top bar
- top bar: Elena, `Parent-created child space`, child-only navigation `Home`, `This week's work`, `Rewards`, points `45 pts`, and `Leave child space`; all controls have 48px touch hit areas
- main content uses the full remaining viewport with a balanced 60/40 two-column grid and no page-level scrolling; only the task list may scroll if needed
- left column: `This week's schoolwork`, `3 of 5 tasks completed`, four compact but readable task cards: Fractions worksheet (+15 pts, Completed), Read Chapter 4 (+10 pts, Completed), Science Plant Cell diagram (+20 pts, In progress, selected), State Symbols & Capital Research (+15 pts, Scheduled). Each has subject, due date/time, status text and icon.
- selected Science detail is a contained panel aligned with the task list or occupying a stable detail area; show short parent-provided instructions, `Mark as complete (+20 pts)` at least 48px high, and `Parent reviews completed work`. No edit/delete/answer controls.
- right column fills vertically with two purposeful cards: Weekly Progress (`3 of 5`, `60% completed`, `45 pts`, progress bar) and Current Family Goal (`Friday Movie Night`, `45 / 70 pts`, `Need 25 more pts`, parent reviews requests). Add a compact upcoming/next-step summary only if needed to avoid dead space; do not invent unsupported features.
- move any sync reassurance into the top bar as a subtle one-line status; do not create a footer.

Visual rules:
- no excessive outer margins; content aligns to viewport edges with 24–32px tablet padding
- right column content should use available vertical space naturally, not cluster at top
- task titles 16–20px equivalent, supporting text readable on a tablet; avoid tiny metadata
- selected/in-progress/completed/scheduled states use text + icon + border, not color alone
- preserve no tracking/ads/analytics in child space
- output should look like a child could use it immediately on a landscape iPad or Android tablet
