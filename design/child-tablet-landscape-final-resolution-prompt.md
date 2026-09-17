Create the final independent Child Space landscape tablet UI. Target only iPad landscape 1180×820 and Android tablet landscape 1280×800. Full-height app viewport, no portrait/phone, no marketing, no school LMS, no teacher tools. The prototype must visibly and truthfully resolve Today vs This week and Homework vs Class vs Parent practice in one screen system.

HEADER — one navigation level only:
- Left: Elena, lock icon + `Child space`.
- Main nav: `Work` selected, `Rewards`.
- Right: `Leave child space`.
- Do not show `This week's work` in the header, because the content area owns the time filter.
- No grade, avatar, header points, family name, sync/debug text, or parent explanation.

WORK VIEW:
- Under the header, show one compact segmented control only: `Today` and `This week`; Today is active by default.
- The control must be a real-looking view switcher with both states represented in the same prototype: show Today as the active main list, and include a clearly visible preview/summary of what This week contains, or implement a working click toggle if possible.
- Today title: `Today` + `Thursday, Oct 24`.
- This week state, when selected, must show the complete five-item weekly list grouped by date: `Today`, `Wednesday`, and `Friday`. Do not merely show a statistic.
- In Today state, show only today’s items: the Science homework and Piano class. No bottom link saying “Tap this week”; the segmented control is the only way to change range.
- In This week state, show all five items and make each group/date explicit. Use a locally scrollable list only; no page-level scroll.

TASK TYPES AND CONTENT:
Use exactly these child-facing labels and semantics:
1. `Homework` · Math · Fractions worksheet · Due Wednesday · Completed · +15 pts earned
2. `Homework` · ELA / Reading · Read Chapter 4 · Due Wednesday · Completed · +10 pts earned
3. `Homework` · Science · Science Plant Cell diagram · Due today at 5:00 PM · Completed · +20 pts earned
4. `Class` · Piano · Piano lesson · Today, 4:30–5:30 PM · Scheduled · +15 pts
5. `Parent practice` · ELA · Vocabulary review · Due Friday · Scheduled · +10 pts

Every card must show:
- type label: Homework, Class, or Parent practice
- subject/class name and title
- the correct time semantic: `Due ...` for homework/practice, `... PM` schedule/range for Class
- status with icon and text
- points

Class rules:
- Show a clock icon and `Today, 4:30–5:30 PM`.
- Before 5:30 PM, the action is visibly disabled and reads `Available after class` (not clickable-looking).
- The completed-state example must show `Completed — +15 pts earned` only after class; do not imply it is currently completed.
- Explain this once in a compact child-facing phrase: `Check in after class`.

Completion rules:
- Homework and Parent practice use a checkbox or `Mark complete` action and show `Completed — +X pts earned` after completion.
- Class uses the same completion pattern but only becomes available after the end time.
- Award points once after confirmed completion; no duplicate review/sync explanation.

RIGHT COLUMN — weekly scope explicit:
- Card title `Weekly progress` and subtitle `This week`.
- Show exactly `3 of 5 done`, `60% completed`, and `45 pts toward rewards`.
- Show a compact type breakdown: `2 Homework done · 1 Class scheduled · 1 Parent practice scheduled`.
- One compact reward card: `Friday Movie Night`, `45 / 70 pts`, `Need 25 more pts`, `Your parent approves rewards.`
- Do not show a separate daily progress card or class schedule.

VISUAL/UX:
- Type labels, icons, and text must distinguish categories; never rely on color alone.
- Minimum 48px touch targets and visible focus states.
- Keep the app sparse and child-readable. No extra explanations, date-range labels, duplicate controls, bottom links, engineering notes, or design-board annotations.
- At both target viewports: no horizontal overflow; shell height exactly fills viewport; only task list can scroll.
