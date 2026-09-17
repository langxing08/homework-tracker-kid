# Independent Child Space — Task Density States (No Rewards)

## Status
[DONE] — two child-facing density states generated, cleaned of unrelated content, counted consistently, and rendered at real tablet-landscape viewports.

## Artifacts
- `design/child-density-low-prompt.md` / `design/child-density-high-prompt.md` — generation briefs.
- `design/child-density-low.json` / `design/child-density-high.json` — Stitch responses.
- `design/out/child-density-low.html` / `design/out/child-density-high.html` — prototype source.
- `design/out/hq/child-density-low-1180x820-hq.png` (2360×1640), `-1280x800-hq.png` (2560×1600)
- `design/out/hq/child-density-high-1180x820-hq.png` (2360×1640), `-1280x800-hq.png` (2560×1600)

## Low-density state (light day)
- `Needs attention` 2: Fractions worksheet (Due Wednesday), Read Chapter 4 (Due Wednesday)
- `Today` 2: Science Plant Cell diagram (Due today at 5:00 PM), Piano lesson (Today, 4:30–5:30 PM, `Available after class`)
- Weekly progress: `0 of 5 done`, `0%`, `Earned this week: 0 pts`
- Summary strip: `2 tasks today · 2 from earlier this week`
- No task list scrolling required.

## High-density state (busy week)
- Header caption: `Today · Thursday, Oct 24 · 11 tasks`; week total `15 tasks (Mon: 1 · Tue: 1 · Wed: 3 · Today: 6 · Fri: 4)`
- `Needs attention` 5: Fractions worksheet (Mon), Read Chapter 4 (Tue), History timeline (Wed), Multiplication practice (Wed), Lab notes write-up (Wed)
- `Today` 6: Plant Cell diagram, Piano lesson, Vocabulary review, Sketchbook page, Swim practice, Word problems set 3
- Friday group holds the remaining 4 homework tasks
- Only the task list scrolls, with a `Scroll for more tasks` bottom fade.
- Weekly progress: `0 of 15 done`, `0%`, `0 / 15 tasks`, breakdown `0 Homework done (11 pending) · 2 Class scheduled · 2 Parent practice scheduled`, `Earned this week 0 pts`

## Removed content (was unrelated to the child scope)
- `Rewards` navigation and all reward goal / redemption / approval copy — removed.
- `Parent Verification` PIN keypad modal in the low-density screen — removed.
- `Quiet Study Time` affirmation card and `All systems ready` status — removed.
- `Open full week schedule` button in the high-density screen — removed.

## Verification
- No `gatekeeper`, `Parent Verification`, `Quiet Study Time`, or `Open full week schedule` strings remain in either file.
- `reward` now appears only inside HTML comments that state rewards are excluded; no reward UI or copy is rendered.
- Counts reconciled across header, sections, and right column: 5 + 6 visible today plus 4 on Friday equals the 15-task weekly total; type breakdown matches visible types (11 Homework, 2 Class, 2 Parent practice).
- Rendered with headless Chromium at 1180×820 and 1280×800, device scale 2; files verified as 2360×1640 and 2560×1600.

## Flattening pass (nested-box fix)
Removed the card-inside-card look reported in `Needs attention`:
- Task type labels are now colored uppercase text instead of filled rounded badges.
- `Due ...` labels are plain text; `Not completed` and points are text rather than filled pills.
- Task checkbox chips lost their fill and use a smaller radius.
- Section containers lost their background, border, and shadow; sections are marked by headings plus a single rule.
- Right column and `This week` summary lost inner background panels and rounded day boxes, which became ruled rows.
- The disabled Class action is now a dashed outline reading `Available after class`.


## Flat-row pass (second flattening)
Both states were rebuilt so every task is a flat row and no section nests cards:
- Low-density `Needs attention` and `Today` rows: no card background, border-radius, or shadow — a divider rule per row only.
- Icon tiles replaced with plain 24px icons; checkboxes reduced to 28px outline squares.
- `Mark complete` changed from a filled primary button to an inline text action; the disabled Class action is plain text reading `Available after class`.
- `Finish this first`, `Scheduled`, count badges, and `0 of 5 done` lost their pills.
- High-density mirrors the same flat rows, including the two optional Class rows.
- Right column cards became top rules instead of white rounded cards in both files.
- Replaced the high-density `Open full week schedule` affordance removal with a plain `Scroll for more tasks` caption.

### Verified after flattening
- Needs attention and Today sections contain 0 nested box-like wrappers in both files.
- Low: 2 Needs attention rows + 2 Today rows. High: 5 Needs attention rows + 6 Today rows (4 checkbox rows + 2 Class rows).
- All required copy strings present; no reward, PIN, or study-note content remains.
- Re-rendered at 1280x800 and 1180x820, device scale 2.

### Known limitation
Screenshot review by the vision tool failed this session, so visual sign-off is by human review of the delivered PNGs.


## Needs attention: copied from the accepted high-density structure
The low-density `Needs attention` section was replaced with the exact row structure already approved in the high-density screen, only restyled to the low-density palette:
- header: warning icon + `Needs attention` + count `2` + `Unfinished work from earlier this week`
- one flat row per task: 28px outline checkbox, `Homework` type label, subject, `Due Wednesday`, bold title, warning icon + `Not completed`
- `Finish this first` kept only as plain colored text on the first row
- points as plain bold text, no filled pills, no card background, border-radius, or shadow

Audit after the swap: Needs attention contains 0 box-like wrappers and 2 divider-separated rows; Today contains 0 box-like wrappers.

## Known limitations
- These are visual prototypes with sample data, not production code.
- Production must derive `Needs attention` from real due timestamps and completion state, keep past unfinished work surfaced until resolved, and server-confirm completion and points.
- Objective screenshot review was unavailable in this session (the vision tool returned unreliable and contradictory readings), so final visual sign-off rests on human review of the attached images.
