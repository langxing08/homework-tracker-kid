Update the independent Child Space landscape tablet UI to make time and task source unambiguous while staying minimal. Target only iPad landscape 1180×820 and Android tablet landscape 1280×800. Full-height app viewport, no portrait/phone, no marketing, no school LMS, no teacher tools, no class schedule, no course timetable, no classroom management.

Core product boundary:
- This product tracks school homework, scheduled extracurricular classes, and parent-assigned learning tasks.
- A `Class` is an extracurricular lesson such as English, piano, ballet, swimming, art, or coding.
- Class cards show the scheduled start time and support the same child action: check complete and earn points after attendance/completion.
- Use task type labels exactly: `Homework`, `Class`, and `Parent practice`.
- Do not use `School assignment` as the only type label; `Homework` is the child-facing label.

HEADER:
- Show only Elena, lock icon + `Child space`, `Today`/`This week's work` child navigation, `Rewards`, and `Leave child space`.
- No grade, avatar, points in header, family name, sync/debug text, date range, or parent explanation.

MAIN LANDSCAPE WORKSPACE:
- 60/40 layout, full viewport, only the left task list locally scrolls.
- The left task area has a compact two-option view switcher: `Today` and `This week`. `Today` is active by default. This is a time filter, not a third navigation system.
- Today view title: `Today` with a small current date such as `Thursday, Oct 24`. Show today’s tasks first and any overdue unfinished task if present. If none: `Nothing planned for today.`
- This week view title: `This week's schoolwork`, with task groups `Today`, `Tomorrow`, and `Later this week` or actual weekday headings. This makes the weekly plan scannable without repeating a large date range in every card.

TASK CARD CONTENT — only necessary fields:
- source/type label: exactly one of `Homework`, `Class`, or `Parent practice`
- subject or class name
- task title
- for `Homework` and `Parent practice`: due time/date
- for `Class`: scheduled start time, e.g. `Today at 4:30 PM`
- status with icon and text
- points and completion result

Class cards must visibly differ in semantics, not only color:
- label `Class`
- clock icon and scheduled start time
- action `Mark complete` after the class
- completion result `Completed — +15 pts earned`

Homework and parent practice cards:
- label `Homework` or `Parent practice`
- due icon and due time/date
- action `Mark complete`
- completion result `Completed — +X pts earned`

Use these five sample tasks:
1. `Homework` · Math · Fractions worksheet · Due Wednesday · Completed · +15 pts earned
2. `Homework` · ELA / Reading · Read Chapter 4 (Bridge to Terabithia) · Due Wednesday · Completed · +10 pts earned
3. `Homework` · Science · Science Plant Cell diagram · Due today at 5:00 PM · Completed · +20 pts earned; expanded detail
4. `Class` · Piano · Piano lesson · Today at 4:30 PM · Scheduled · +15 pts
5. `Parent practice` · ELA · Vocabulary review · Due Friday · Scheduled · +10 pts
- no approval/review duplication, no selected label, no edit/delete/answer/upload controls.

- For `Homework` and `Parent practice`, the checkbox means the child finished the work; show points earned immediately after completion.
- For `Class`, the checkbox means the child attended/finished the extracurricular class; show the scheduled time before class and `Mark complete` after it. Award the configured points only once when completed.
- Keep weekly progress consistent with the actual completed count across homework, classes, and parent practice.
- Do not show complex parent-review or sync explanations in the child task list.
- Keep one compact reward goal card: `Friday Movie Night`, `45 / 70 pts`, `Need 25 more pts`, `Your parent approves rewards.`
- Do not show a separate daily progress card, class schedule, lesson count, or duplicate date labels.

VISUAL RULES:
- Make `Today` the clear default action so the child immediately knows what to do now.
- Make `This week` the clear planning view so the child can look ahead.
- Use source labels as readable text plus subtle icon/border, never color alone.
- Keep the interface sparse: no grade, avatar, redundant Home, top points, long explanations, period labels, duplicate reward links, or engineering notes.
- Minimum 48px touch targets, visible focus states, no horizontal overflow, no page-level scroll.