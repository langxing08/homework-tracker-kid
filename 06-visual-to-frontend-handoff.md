# Homework Tracker — 06 Visual Design → Frontend Implementation Handoff

## 1. Handoff status

- Stage: `06-design → 07-frontend`
- Status: `[READY_FOR_FRONTEND]`
- Project root: `/root/projects/homework-tracker-for-kids`
- Frontend agent must implement a real responsive web application, not copy the prototype HTML as production code.

## 2. Read these files first

1. `/root/projects/homework-tracker-for-kids/homework-tracker-for-kids-mvp-prd.md`
2. `/root/projects/homework-tracker-for-kids/homework-tracker-for-kids-prd-brief.md`
3. `/root/projects/homework-tracker-for-kids/parent-onboarding-workspace-handoff.md`
4. `/root/projects/homework-tracker-for-kids/homework-tracker-for-kids-mvp-legal-handoff.md`
5. `/root/projects/homework-tracker-for-kids/landing-page-copy-v1.md`
6. `/root/projects/homework-tracker-for-kids/design/HANDOFF.md`
7. `/root/projects/homework-tracker-for-kids/design/CHILD-SPACE-DENSITY-HANDOFF.md`
8. `/root/projects/homework-tracker-for-kids/design/stitch-design-system.json`
9. `/root/projects/homework-tracker-for-kids/05-copy-to-visual-design-handoff.md`
10. `/root/projects/homework-tracker-for-kids/mvp-launch-gate-checklist.md`
12. `/root/projects/homework-tracker-for-kids/privacy-policy-draft.md`
13. `/root/projects/homework-tracker-for-kids/cookie-policy-draft.md`
14. `/root/projects/homework-tracker-for-kids/design/07-plan-tasks-page-handoff.md`（家长端任务安排页定稿规范 + 变更记录，实现 /app/tasks 时以此为准并优先于本文件的对应部分）

The following are required implementation inputs; do not treat them as optional background reading:

- `05-copy-to-visual-design-handoff.md`: approved copy, SEO, pricing, compliance wording, and conversion constraints.
- `mvp-launch-gate-checklist.md`: launch and implementation gates that remain open after frontend work.
- `privacy-policy-draft.md` and `cookie-policy-draft.md`: source text for the `/privacy` and `/cookies` routes; preserve their approved wording unless an owner-approved revision exists.

Historical design-generation prompts under `design/prompts/` and the older `child-tablet-landscape-*-prompt.md` files are not frontend sources of truth. Use the final handoffs and final prototype references below instead.

Visual reference prototypes:

- Parent desktop: `design/out/homepage-desktop-final-system.html`
- Parent mobile: `design/out/homepage-mobile-final-system.html`
- Parent final references: `design/out/homepage-desktop-final.html`, `design/out/homepage-mobile-final.html`
- Child low density: `design/out/child-density-low.html`
- Child high density: `design/out/child-density-high.html`
- Child high-resolution references: `design/out/hq/child-density-low-1180x820-hq.png`, `design/out/hq/child-density-high-1180x820-hq.png`

Supporting child-space handoffs that remain authoritative for structure:

- `design/CHILD-SPACE-HANDOFF.md`
- `design/CHILD-SPACE-LOW-SCROLL-HANDOFF.md`

These are design references and sample-data prototypes. Do not treat their static copy, hard-coded state, or CDN setup as production implementation.

## 3. Confirmed visual direction

### Parent: Hearth

Warm family productivity tool for busy working parents. It must feel calm, trustworthy, practical, and fast to scan; not childish, not a classroom LMS, not a chore chart, and not a developer tool.

- Background: `#FAF7F2`
- Surface: `#FFFFFF`
- Primary action: `#B85C3E`
- Primary dark/hover: `#8F402A`
- Main ink: `#3A302E`
- Muted ink: `#756D65`
- Border/subtle: `#E9DDD6`
- Warm accent: `#D8A04B`

### Child: Lilac

Active but restrained learning tool for middle-school and especially primary-school children. It should be bright, friendly, easy to scan, and touchable without becoming game-like or visually noisy.

- Background: `#F8F6FC`
- Surface: `#FFFFFF`
- Primary action: `#8064B5`
- Primary dark/hover: `#60458D`
- Main ink: `#302D3C`
- Muted ink: `#716D7C`
- Border/subtle: `#E5DFF0`
- Homework semantic color: `#34729E`
- Class semantic color: `#7957A9`
- Needs attention semantic color: `#A45526`
- Completed semantic color: `#387A5A`

Use text, icons, and structure in addition to color. Never communicate task state by color alone.

## 4. Product boundaries that frontend must preserve

- Parent is the account holder, buyer, and controller.
- Google sign-in initialization idempotently creates one invisible `parent_workspace` and one real default child (`My Child`); the user does not create a family.
- Do not render `Create family`, `Family name`, `Family switcher`, or family-management UI.
- Do not use `family_id` in frontend routes, state names, API payloads, or UI copy; use `parent_workspace_id` where a workspace identifier is required internally.
- Parent onboarding may be skipped and must not block the dashboard.
- Child access is parent-created and limited; children cannot create independent accounts or manage billing.
- Child area has no rewards, reward goals, redemption, approval, or parent-verification UI. Points may be shown only as task/progress feedback where specified by the accepted child design.
- Do not add chores, daily routines, school integrations, AI homework answers, native apps, notifications, printing, or social features.
- Never place real PINs, access links, tokens, API keys, passwords, or connection strings in source fixtures, logs, screenshots, or responses. Use `[REDACTED]` in documentation and sample data.

## 5. Required frontend surfaces

### Public homepage `/`

Implement the approved homepage structure and copy from `landing-page-copy-v1.md`:

1. Header/navigation
2. Hero
3. Problem
4. Value proposition
5. How it works
6. Feature details
7. Parent-control/privacy boundary
8. Pricing
9. FAQ
10. Final CTA
11. Footer

Preserve exact approved copy, SEO metadata, legal links, and cautious compliance wording. Do not invent testimonials, metrics, certifications, integrations, or security claims.

### Parent surface

At minimum support the approved MVP shell for:

- `/app` or the project’s chosen parent dashboard route
- Current-week task view
- Today/weekly progress and task status
- Child profile editing for the automatically created default child
- Task create/edit/delete affordances
- Parent-controlled child access settings
- Onboarding that can be skipped

Parent dashboard should optimize for quick scanning and low interaction cost on phone and desktop.

### Child surface

At minimum support:

- Child entry/access route supplied by the parent-controlled access flow
- `Today` and `This week` switching
- `Needs attention` before `Today`
- Flat task rows; no card-inside-card nesting
- Past unfinished work surfaced under `Needs attention`
- Only the task list may scroll when the task count is high
- Low-density and high-density layouts represented by real data, not separate hard-coded pages
- iPad portrait and landscape touch layouts

## 6. Child task logic

Implement from server/state data:

- `Needs attention`: tasks whose due time/date has passed within the current week and remain incomplete.
- Keep unfinished past-week tasks visible until completed or otherwise resolved according to the product rules.
- `Today`: tasks due today plus today’s scheduled class/practice items.
- `This week`: the remaining weekly schedule grouped by date.
- A task must not appear in both `Needs attention` and `Today` at the same time.
- Completion must be idempotent and server-confirmed; prevent duplicate point awards from repeated clicks.
- All counts, progress percentages, and point totals must be derived from the same task dataset.

## 7. Responsive and accessibility requirements

- Parent: formal support for phone and desktop browsers; do not use a fixed desktop canvas.
- Child: formal support for iPad portrait and landscape, including 1180×820 and 1280×800 reference sizes.
- No horizontal overflow at supported widths.
- Touch targets at least 44×44 CSS pixels where practical.
- Visible keyboard focus and semantic headings/landmarks.
- Sufficient contrast for text, controls, and status labels.
- Do not rely on hover for essential actions.
- Preserve the flat-row child layout and low-scroll objective.
- Verify loading, empty, error, unauthorized, and completed states.

## 8. Implementation requirements

- Extract design tokens into the frontend theme/CSS variables instead of scattering raw hex values.
- Keep parent and child themes separate but brand-related.
- Use real routes and data models; do not ship prototype-only static HTML.
- Use the project’s existing stack if present. Inspect the repository first and report what you find.
- The repository currently contains no application code, package manifest, or framework setup. Do not assume a stack silently: report the chosen stack, dependencies, and scripts as an explicit decision before generating a large codebase.
- Do not add an unrelated dependency or rewrite the project structure without justification.
- Keep sensitive access values out of URLs where possible; do not expose them in client logs.
- Add tests for task grouping, completion idempotency, counts, and responsive critical components.

## 9. Frontend acceptance checklist

### Scope and product rules

- [ ] No user-facing family-creation flow.
- [ ] Automatic `parent_workspace` and default child flow is represented.
- [ ] No child independent signup or billing UI.
- [ ] No child rewards/redemption/approval UI.
- [ ] No credentials or sensitive access values committed or logged.

### Visual implementation

- [ ] Parent uses Hearth tokens.
- [ ] Child uses Lilac tokens.
- [ ] Parent and child are visibly related but not identical.
- [ ] Child rows are flat and not nested cards.
- [ ] `Needs attention` appears before `Today`.
- [ ] No color-only status communication.

### Responsive QA

- [ ] Parent phone viewport verified.
- [ ] Parent desktop viewport verified.
- [ ] Child iPad portrait verified.
- [ ] Child iPad landscape verified at 1180×820 and 1280×800.
- [ ] No horizontal overflow.
- [ ] High-density task-list-only scrolling verified.
- [ ] Touch targets and keyboard focus verified.

### Functional QA

- [ ] Task grouping and counts derive from one dataset.
- [ ] Completion is idempotent.
- [ ] Progress and points remain consistent after refresh.
- [ ] Loading, empty, error, unauthorized, and completed states exist.
- [ ] Exact approved marketing/legal copy is preserved on `/`.

## 10. Start prompt for the frontend agent

```text
You are the frontend implementation agent for Homework Tracker.

Work in: /root/projects/homework-tracker-for-kids
Read first: 06-visual-to-frontend-handoff.md and every file listed in its "Read these files first" section.

First inspect the repository, existing app stack, routes, package scripts, and current tests. Do not assume a framework and do not rewrite the setup without evidence.

Implement the approved design as a real responsive frontend:
- Parent theme: Hearth.
- Child theme: Lilac.
- Parent is the buyer/controller; child access is parent-created and limited.
- No user-facing family creation, family name, family switcher, or family-management flow.
- Google initialization creates one invisible parent_workspace and a real default child; onboarding can be skipped.
- Preserve Today/This week, Needs attention before Today, flat child rows, and task-list-only scrolling for dense weeks.
- Do not add child rewards, redemption, approval, PIN modal, chores, school integrations, AI homework help, native apps, or unrelated features.

Use the prototype files only as visual references, not as production code. Extract tokens, use real routes/data, and keep sensitive values out of source, logs, screenshots, and responses.

Implement incrementally. After each meaningful slice run the available tests/lint/build. Add tests for task grouping, Needs attention exclusion from Today, completion idempotency, counts/progress, and critical responsive behavior.

Before reporting completion, verify parent phone/desktop and child iPad portrait/landscape, including 1180x820 and 1280x800, with no horizontal overflow. Report files changed, commands run and their real results, known issues, and remaining implementation gates. Do not claim backend/auth/payment integration is complete unless it was actually implemented and tested.
```

## 11. Required frontend agent report

The next agent must return:

- Repository/framework findings
- Files changed
- Routes/components implemented
- Design tokens implemented
- Tests/lint/build commands and real output
- Responsive viewport verification results
- Known issues and unimplemented backend/auth/payment gates
- Any product ambiguity requiring owner confirmation

Final status must be one of: `[DONE]`, `[NEEDS_REVIEW]`, or `[BLOCKED]`.
