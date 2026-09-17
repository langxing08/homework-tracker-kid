Create a high-clarity, low-density independent Child Space tablet-landscape UI: a comfortable day with FEW tasks. This is a real product state screen, not a design board, storyboard, or marketing page.

CRITICAL CONSTRAINT — NO REWARDS ANYWHERE
- Do not show a Rewards navigation item, reward goal, reward card, reward progress, redemption, approval note, reward balance, or any reward-related text.
- Points appear only as per-task points and the points already earned this week.
- Header navigation must contain only `Work` as the single selected item plus `Leave child space`.

TARGETS
- iPad landscape 1180×820 and Android tablet landscape 1280×800 CSS px only. Full-height app shell, no page-level scroll, no horizontal overflow.
- Large readable type: task title 18–20px, metadata 14–15px with strong contrast. Do not use tiny gray metadata.
- Comfortable compact rows 72–84px. Because this is the low-density state, the task list must NOT scroll: everything fits inside the viewport with generous breathing room and some intentional empty space.

CHILD-ONLY HEADER
- Left: Elena, lock icon + `Child space`.
- Nav: `Work` selected only.
- Right: `Leave child space`.
- No grade, avatar initials, family name, header points, sync/debug text, parent explanations.

WORK VIEW — LOW-DENSITY STATE
- Compact segmented control directly below the header with two clearly visible, clickable-looking tabs: `Today` and `This week`. Today is selected.
- A small, child-readable state caption below the control: `Today · Thursday, Oct 24`.
- Section 1 heading: `Needs attention` with a small count badge `1`.
  - One card only: `Homework` type label · `Math` · `Fractions worksheet` · `Due Wednesday` · `Not completed` · `+15 pts`. Use amber/coral attention treatment with a warning icon plus the text `Not completed` — never color alone.
  - Include a compact child-readable line: `Finish this first`.
- Section 2 heading: `Today` with a small count badge `2`.
  - Card A: `Homework` · `Science` · `Science Plant Cell diagram` · `Due today at 5:00 PM` · `Not completed` · `+20 pts` with one `Mark complete` action.
  - Card B: `Class` · `Piano` · `Piano lesson` · `Today, 4:30–5:30 PM` · `Scheduled` · `+15 pts` with clock icon, visibly disabled action reading `Available after class`, plus compact phrase `Check in after class`.
- Below the two sections, add a quiet summary strip that keeps the low-density state honest and states that this is a light day, e.g. `3 tasks need you today · 1 from earlier this week`.
- Do not add reward content here. A small line about this week’s earned points is acceptable: `Earned this week: 0 pts` only if it matches the visible statuses.

THIS WEEK TAB
- `This week` must be present and visibly clickable-looking in this screen.
- Add a compact, clearly designed `This week` context block that shows what that tab contains without hiding the tab itself, for example a small panel headed `This week` reading `5 tasks · Wednesday, Today, Friday` with three compact grouped rows: `Wednesday — Fractions worksheet, Read Chapter 4`, `Today — Science Plant Cell diagram, Piano lesson`, `Friday — Vocabulary review`.
- This block is the second state of the same segmented control; both tabs must look interactive, with a visible focus ring on the selected tab.

RIGHT COLUMN — TASK PROGRESS ONLY
- Card title `Weekly progress`, subtitle `This week`.
- Show exactly `0 of 5 done` and `0% completed`, with a compact progress bar. Counts must match the visible statuses.
- Show one compact type breakdown: `0 Homework done · 1 Class scheduled · 1 Parent practice scheduled` only if it matches the visible state; otherwise use the exact visible counts.
- Show `Earned this week: 0 pts`.
- No reward card, no points-toward-reward line, no parent approval copy anywhere.

VISUAL SYSTEM
- Warm cream #FFF9F0 canvas, white cards, deep navy #24324A primary text, slate #5B687A secondary text with strong contrast.
- Task type encoding: Homework blue #E8F3FF / #2563A6; Class violet #F1EBFF / #7045B5; Parent practice coral-orange #FFF0E6 / #B95728; attention amber treatment with icon and text.
- Newsreader headings, DM Sans UI, restrained shadows, calm sparse child-readable composition.
- Minimum 48px touch targets, visible focus states.
- No route labels, annotations, handoff notes, design-review controls, engineering copy, or duplicate controls in the visible app. The screenshot must look ready for a child to use.
