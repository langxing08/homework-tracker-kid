# Independent Child Experience — Tablet Design System

Create a separate authenticated child-facing web experience for Homework Tracker, distinct from the parent marketing homepage and parent dashboard. This is a product screen, not a marketing mockup. Generate a high-fidelity responsive web design in US English for iPad and Android tablet browsers, with both portrait and landscape intent. Use the existing warm family productivity visual system: warm cream background, terracotta action color, deep teal structure, warm gold points, Newsreader for friendly headings and DM Sans for readable UI. Keep it simpler, calmer, and more touch-first than the parent UI; do not make it look like a chore chart, game, school LMS, or native app.

Product and permission boundary:
- A parent creates the child space and grants access through a secure family link/code and child PIN; the child never independently registers.
- This child experience is limited to one parent-created family/child space.
- Children can view assigned school homework and parent-assigned learning tasks, open task details, mark a task complete, view progress, view current points, browse parent-set rewards, and request a redemption.
- Children cannot edit/delete tasks, change points, create rewards, manage billing, change family settings, invite users, access parent data, or see any sign-up/login/checkout/upgrade marketing CTA.
- Do not include household chores, habits, school LMS integration, teacher tools, AI answers, uploads, photo recognition, notifications, or complex badges.
- Do not claim COPPA/FERPA compliance or other legal/security certifications.
- Child area must not load or expose analytics, advertising, session recording, heatmaps, child email, real name, or sensitive data.

Create these distinct screens/states in one coherent child product flow:
1. Child access screen: friendly welcome, family code or secure link context, child PIN entry, privacy boundary note "Ask a parent for your access code or PIN." Include loading, invalid code/PIN, expired link, and locked/try-again state treatment in the design annotations or visible state examples. No account creation.
2. Child home/dashboard: header with child nickname "Elena", simple greeting, current-week progress card showing "3 of 5 tasks completed" and "60% completed", current points "45 pts", and two clear destinations: This week's work and Rewards. Include a quiet parent-controlled label and a safe "Leave child space" action that returns to access screen; no parent navigation.
3. This week's work: touch-friendly task list grouped by day or status, with visible subject, due date, points, and completion state. Use approved sample tasks: Fractions worksheet (+15 pts), Read Chapter 4 (+10 pts), Science Plant Cell diagram (+20 pts). Include completed, in-progress, and scheduled treatment. Include empty week state and overdue state annotations without adding unsupported features.
4. Task detail: title, subject, due date, instructions/description, points, and one large "Mark as complete" action. After completion show confirmation, earned points, disabled/completed state, and clear note that the parent controls task details and rewards. Do not provide edit controls or answer hints.
5. Rewards: parent-set reward cards such as "Friday Movie Night", points required, current balance, request button, pending request state, insufficient points state, and approved/redeemed state. Make clear the parent reviews requests; child cannot create or edit rewards.

Interaction specification visible in the design/handoff:
- Default focus order follows heading, progress, primary navigation, content, then sign-out/leave action.
- All touch targets are at least 44px; focus rings are visible; contrast is readable in sunlight; no color-only status communication.
- Completion is reversible only through an explicit parent-controlled flow; child UI should not show an undo/edit control unless clearly labeled and approved. Prefer completion confirmation and parent review.
- Loading, error, offline/save-failed, expired access, and empty states must be designed. For save failure, do not falsely show points as earned; show "We couldn't save that yet" and a retry action.
- Use browser-first language, not app download language.

Composition:
- Include a small tablet frame or browser chrome only as contextual presentation; the actual child UI must be legible and extractable.
- Make landscape a two-column tablet composition where useful: task list plus progress/reward summary. Portrait remains a single-column touch-first flow.
- No marketing header, pricing, footer links, parent dashboard, or trial CTA inside the child product.
- Add a compact design annotation area at the bottom or side documenting route names and interaction states for frontend handoff.
