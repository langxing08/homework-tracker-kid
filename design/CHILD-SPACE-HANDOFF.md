# Independent Child Space — Design & Interaction Handoff

## Status
[DONE] — independent child experience design is complete for design handoff. It is separate from the parent marketing page and parent dashboard.

## Design artifacts
- `design/out/child-tablet-landscape-final.html` — final iPad/Android tablet landscape child workspace.
- `design/out/child-tablet-landscape-1180x820-hq.png` — iPad landscape viewport reference.
- `design/out/child-tablet-landscape-1280x800-hq.png` — Android tablet landscape viewport reference.
- `design/out/child-tablet-landscape-final.png` — source landscape visual reference.
- `design/child-experience-tablet-prompt.md` — source design brief for the full child flow.
- `design/child-experience-portrait-prompt.md` — portrait interaction brief.
- `design/child-tablet-landscape-prompt.md` — production-oriented landscape screen brief.

## Simplification decisions
- Remove grade, avatar/initial, redundant Home tab, header points badge, sync/family-plan status, current-period/week labels, selection labels, instructional helper text, duplicate reward links, and repeated point breakdowns.
- Keep only child nickname, Child space label, Today/This week filter, Work, Leave child space, task type/title/subject/time/status/points, weekly percentage, and overdue attention.
- Rewards are intentionally outside Child Space: parent and child may agree verbally; the parent manually redeems/fulfills the reward in the parent experience. Do not show Rewards navigation, reward goals, redemption requests, reward balances, or reward approval text to the child.
- Points remain visible only as learning progress and earned task points; they are not labeled as points toward rewards.

## Child-facing color system
- Keep the child UI warm and calm with soft cream `#FFF9F0` and white cards.
- Use deep friendly navy `#24324A` for primary text and slate `#5B687A` for secondary text.
- Encode task type consistently: Homework = blue `#E8F3FF` / `#2563A6`; Class = violet `#F1EBFF` / `#7045B5`; Parent practice = coral-orange `#FFF0E6` / `#B95728`.
- Encode completion separately: teal-green `#E7F7F0` / `#16805F` with a check icon and `Completed` text.
- Encode points with sunny gold `#FFF5D6` / `#996B00`; encode the reward goal with deeper amber `#FFF8DF` / `#D49316`.
- Encode locked class completion with readable blue-gray `#E8EDF2` / `#657386` plus a lock icon and exact available time.
- Never rely on color alone; every semantic color also has text and/or an icon.
- Do not expose sync status, device compatibility labels, parent verification notes, or point-setting rules in the child task workspace. Keep only `Your parent reviews reward requests.`

- `/child/access` — family code + child PIN entry. No child registration.
- `/child/home` — weekly overview, progress, points, and child-only navigation.
- `/child/tasks` — touch-first weekly/all task list.
- `/child/tasks/:taskId` — task details and completion submission.
- `/child/rewards` — parent-created rewards and child redemption requests.
- `/child/access` — safe exit destination; never redirects to parent billing or signup.

## Child permissions
Allowed:
- View assigned homework, scheduled extracurricular classes, and parent-assigned learning tasks.
- Open task or class details.
- Mark homework, class attendance/completion, or parent practice complete.
- View progress and earned points.

Not allowed or shown:
- Independent registration or email account.
- Task edit/delete, point changes, or reward creation.
- Billing, subscription, checkout, upgrade, or parent dashboard.
- Family settings, invitations, multi-family switching, or parent data.
- Chores, habits, school LMS, AI answers, uploads, photo recognition, notifications, or complex badge/game systems.

## Interaction states
### Access
- Initial code/PIN entry
- Loading
- Invalid code or PIN
- Incomplete PIN
- Expired link
- Temporary lock after repeated failures
- Network/service failure
- Parent-assisted PIN recovery instruction

### Home/tasks
- Tasks available
- Empty week
- Completed, in-progress, scheduled, overdue
- All tasks complete
- Syncing
- Save failure: `We couldn't save that yet` + Retry; do not award points before confirmation
- Parent-updated/deleted task reconciliation

### Task detail
- Read-only title, subject, due date, instructions, and points
- `Mark as complete` action
- Submitted/pending parent review state
- Completed/confirmed state
- Save failure and retry
- No answer hints, uploads, or child edit controls

### Rewards
- Available reward
- Insufficient points
- Request submitted/pending
- Parent approved/redeemed
- No rewards configured
- Rewards load failure
- Parent remains the reward controller

## Responsive behavior
- Tablet landscape 1180×820 (iPad reference) and 1280×800 (Android tablet reference): full-height two-column task workspace.
- Portrait and phone layouts are out of scope for this child experience; do not ship or use the portrait prototype as the target design.
- The task list may scroll locally; the page shell must not horizontally overflow or become a long document.
- The visual prototype must implement the Today/This week toggle with real DOM state changes: selected tab, hidden/shown panel, heading and date range update. The This week panel must contain all five sample items grouped by Wednesday, Today, and Friday.
- At least one Class card must visibly show a disabled pre-end-time action (`Available after class`) and a scheduled range; production code must enable completion only after the configured end timestamp.

## Front-end implementation rules
- Treat generated HTML as visual prototypes, not production routes or data.
- Use real authenticated/parent-created access tokens or family code + PIN handling; never hardcode sample codes or PINs.
- Keep child routes isolated from parent analytics, advertising, session recording, heatmaps, and nonessential third-party scripts.
- Do not expose child email, real name, sensitive notes, PINs, access tokens, or child identifiers to analytics/logging.
- Keep points and redemption state server-confirmed. Do not show points as earned on a failed save.
- Parent review/approval behavior must match the final product contract; the visual prototype intentionally shows a pending/parent-review boundary.
- Replace sample names, dates, points, and tasks with API data before production.

## Known prototype-only content
The generated boards include route/state labels and a tablet guardrail note for design review. Remove those inspection annotations from the shipped child UI. The shipped child UI should contain only child-facing navigation and product content.

## Final acceptance
- [x] Separate child experience, not only a marketing-page mockup.
- [x] Access, home, tasks, task detail, rewards represented.
- [x] Child permissions and forbidden parent actions represented.
- [x] Tablet landscape primary layout represented.
- [x] Portrait flow and access edge states represented.
- [x] No trial, signup, billing, checkout, or parent marketing CTA.
- [x] Completion, save failure, pending review, reward request, and exit behavior specified.
- [x] Front-end boundary and privacy isolation documented.
