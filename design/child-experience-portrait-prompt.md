# Independent Child Experience — Mobile/Portrait Design System

Create a separate authenticated child-facing web experience for Homework Tracker, distinct from the parent marketing homepage and parent dashboard. Design a touch-first responsive web product for iPad and Android tablet browsers in portrait, while remaining usable at narrow widths for testing. Use US English, warm cream, terracotta, deep teal, warm gold, Newsreader headings, and DM Sans UI. Keep the experience simple and calm for elementary-school children, not a marketing page, game, chore chart, school LMS, or native app.

Use the same product and permission boundary as the tablet design: parent-created access only; secure family link/code and child PIN; no independent registration; one limited family/child space; view assigned schoolwork and parent-assigned learning tasks; open details; mark complete; view progress and points; browse parent-set rewards; request redemption. No task editing/deletion, point changes, reward creation, billing, family settings, invitations, parent data, trial, signup, login, checkout, upgrade, analytics, advertising, session recording, child email/real name/sensitive data, chores, habits, LMS, AI answers, uploads, photo recognition, notifications, or complex badges.

Design these screens and states as a coherent standalone flow:
- `/child/access`: welcome, code/PIN entry, ask-parent note; invalid, expired, locked, loading states; never a sign-up form.
- `/child/home`: Elena greeting, 3 of 5 completed, 60% completed, 45 pts, buttons for This week's work and Rewards, parent-controlled label, Leave child space.
- `/child/tasks`: grouped task list with Fractions worksheet +15 pts, Read Chapter 4 +10 pts, Science Plant Cell diagram +20 pts; completed/in-progress/scheduled; empty and overdue states.
- `/child/tasks/:taskId`: readable details and one large Mark as complete CTA; confirmation and save-failure retry states; no edit or answer hints.
- `/child/rewards`: Friday Movie Night, required points, balance, request, pending, insufficient balance, approved/redeemed; parent reviews requests.

Portrait rules:
- One-column layout with persistent, simple bottom or top navigation for Home, Work, Rewards; no parent navigation.
- Minimum 44px touch targets, visible focus rings, readable contrast, status labels plus icons/text, generous spacing.
- Completion must not falsely award points if saving fails. Show "We couldn't save that yet" and Retry.
- Leave child space returns to access; never logs into parent account.
- Include a compact annotation panel documenting routes, state transitions, and tablet landscape adaptation for frontend handoff.
