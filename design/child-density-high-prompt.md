Create a high-clarity, high-density independent Child Space tablet-landscape UI: a busy week with MANY tasks. This is a real product state screen, not a design board, storyboard, or marketing page.

CRITICAL CONSTRAINT — NO REWARDS ANYWHERE
- Do not show a Rewards navigation item, reward goal, reward card, reward progress, redemption, approval note, reward balance, or any reward-related text.
- Points appear only as per-task points and the points already earned this week.
- Header navigation must contain only `Work` as the single selected item plus `Leave child space`.

TARGETS
- iPad landscape 1180×820 and Android tablet landscape 1280×800 CSS px only. Full-height app shell, no page-level scroll, no horizontal overflow.
- Large readable type: task title 18–20px, metadata 14–15px with strong contrast. Even at high density, do not shrink text below readable tablet sizes and do not use tiny gray metadata.
- Compact rows 64–72px so more tasks fit in one viewport, but every row stays legible.
- ONLY the task list scrolls locally, with a visible scroll affordance or fade at the bottom edge of the list. The app shell, header, segmented control, and right column must not scroll or overflow.

CHILD-ONLY HEADER
- Left: Elena, lock icon + `Child space`.
- Nav: `Work` selected only.
- Right: `Leave child space`.
- No grade, avatar initials, family name, header points, sync/debug text, parent explanations.

WORK VIEW — HIGH-DENSITY STATE
- Compact segmented control directly below the header with two clearly visible, clickable-looking tabs: `Today` and `This week`. Today is selected, with a visible focus ring on the selected tab.
- A small, child-readable caption below the control: `Today · Thursday, Oct 24 · 11 tasks`.
- Section 1 heading: `Needs attention` with a count badge `5`.
  - Five compact cards, all `Not completed` with warning icon plus text and amber/coral attention treatment:
    1. `Homework` · `Math` · `Fractions worksheet` · `Due Monday` · `+15 pts`
    2. `Homework` · `ELA / Reading` · `Read Chapter 4` · `Due Tuesday` · `+10 pts`
    3. `Homework` · `Social Studies` · `History timeline` · `Due Wednesday` · `+15 pts`
    4. `Parent practice` · `Math` · `Multiplication practice` · `Due Wednesday` · `+10 pts`
    5. `Homework` · `Science` · `Lab notes write-up` · `Due Wednesday` · `+20 pts`
- Section 2 heading: `Today` with a count badge `6`.
  - Six compact cards:
    1. `Homework` · `Science` · `Science Plant Cell diagram` · `Due today at 5:00 PM` · `Not completed` · `+20 pts`
    2. `Class` · `Piano` · `Piano lesson` · `Today, 4:30–5:30 PM` · `Scheduled` · `+15 pts` with clock icon, disabled action `Available after class`, compact phrase `Check in after class`
    3. `Parent practice` · `ELA` · `Vocabulary review` · `Due today` · `Not completed` · `+10 pts`
    4. `Homework` · `Art` · `Sketchbook page` · `Due today at 7:00 PM` · `Not completed` · `+10 pts`
    5. `Class` · `Swim` · `Swim practice` · `Today, 6:00–7:00 PM` · `Scheduled` · `+10 pts` with disabled `Available after class`
    6. `Homework` · `Math` · `Word problems set 3` · `Due today at 8:30 PM` · `Not completed` · `+15 pts`
  - Show the last visible row partially cut off with a soft fade at the list bottom edge, communicating local scroll.

THIS WEEK TAB
- `This week` must be present and visibly clickable-looking in this screen, with the segmented control showing both states as interactive.
- Add a compact `This week` context block so the weekly dense state is explicit without hiding the tab, for example a small panel headed `This week` reading `14 tasks · Wednesday, Today, Friday` with compact grouped rows: `Wednesday (4)`, `Today (6)`, `Friday (4)` and a short item preview per group.
- The weekly list is locally scrollable only; the shell must not scroll.

RIGHT COLUMN — TASK PROGRESS ONLY
- Card title `Weekly progress`, subtitle `This week`.
- Show `0 of 14 done` and `0% completed` with a compact progress bar, matching the visible dense state.
- Show one compact type breakdown using exact visible counts, for example `0 Homework done · 2 Class scheduled · 2 Parent practice scheduled`.
- Show `Earned this week: 0 pts`.
- No reward card, no points-toward-reward line, no parent approval copy anywhere.

VISUAL SYSTEM
- Warm cream #FFF9F0 canvas, white cards, deep navy #24324A primary text, slate #5B687A secondary text with strong contrast.
- Task type encoding: Homework blue #E8F3FF / #2563A6; Class violet #F1EBFF / #7045B5; Parent practice coral-orange #FFF0E6 / #B95728; attention amber treatment with icon and text.
- Keep the hierarchy obvious through section headings and counts so a child can scan the dense list fast.
- Newsreader headings, DM Sans UI, restrained shadows. Minimum 48px touch targets, visible focus states.
- No route labels, annotations, handoff notes, design-review controls, engineering copy, or duplicate controls in the visible app.
