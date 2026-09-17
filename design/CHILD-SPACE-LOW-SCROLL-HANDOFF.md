# Independent Child Space — Low-Scroll Overdue Work Revision

## Status
[DONE] — revised landscape tablet design generated and downloaded after incorporating the requirement to surface unfinished work from earlier days in the first viewport.

## New artifacts
- `design/child-tablet-landscape-overdue-focus-prompt.md` — revision brief.
- `design/child-tablet-landscape-overdue-focus.json` — Stitch generation response.
- `design/out/child-tablet-landscape-overdue-focus.html` — generated visual prototype.
- `design/out/child-tablet-landscape-overdue-focus.png` — generated screenshot.

## Revision decisions
- Today remains the default view.
- `Needs attention` appears before `Due today`.
- Wednesday unfinished work is visible immediately: Fractions worksheet and Read Chapter 4.
- Today’s Science task and Piano class remain visible in the same first-view workspace.
- This week remains a real range toggle and includes the Friday Vocabulary review item.
- Only the task list is allowed to scroll locally; the app shell is full-height.
- Child-only navigation and reward summary remain separate from parent controls.

## Verification
- Stitch generation returned COMPLETE screen `9194852d93c54e32afcba260ce308574`.
- HTML and PNG downloads succeeded.
- Generated HTML contains: `Needs attention`, both Wednesday tasks, `Due today`, `This week`, `Available after class`, `Vocabulary review`, `0 of 5 done`, and `0% completed`.
- Screenshot review confirms the Wednesday unfinished tasks are visually above today’s work and the two-column shell fits the viewport.

## QA note
The visual review found the supporting metadata and right-column breakdown smaller/lower-contrast than ideal for children. Before production implementation, increase secondary text size/contrast and keep the exact visible status counts aligned with real API data.

## Production boundary
The prototype uses sample data. Production must compute `Needs attention` from due timestamps and completion state, retain past unfinished work until resolved, and server-confirm completion and points.
