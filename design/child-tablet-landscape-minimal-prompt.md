Create the final minimal independent Child Space app for landscape iPad and Android tablets only: iPad 1180×820 and Android tablet 1280×800. This must look like a real full-height child-facing app, not a marketing page, storyboard, poster, or design board. No portrait/phone design.

Use warm cream, deep teal, terracotta, and warm gold with Newsreader headings and DM Sans UI. Keep the interface calm and extremely simple. Show only information that helps a child understand what to do next, complete work, see progress, and understand the parent-set reward.

HEADER — only essential controls:
- show child nickname `Elena`; no avatar, no grade, no age, no email, no family name
- small lock icon + `Child space` only; do not explain parent control in the persistent header
- child navigation with exactly two items: `This week's work` and `Rewards`; the work view is the default, so no redundant Home tab
- one `Leave child space` control at the far right; it returns to `/child/access`
- do not show points, sync status, dates, app name, marketing, or parent controls in the header

MAIN — fill the landscape tablet viewport with a 60/40 two-column layout. No page-level scroll; only the task list can locally scroll.

LEFT COLUMN:
- heading `This week's schoolwork` and one count `3 of 5 completed`
- exactly five compact but readable touch cards. Each card contains only subject, title, due information, status with icon/text, and points:
  1. Fractions worksheet — Math — Due Wednesday — Completed — +15 pts earned
  2. Read Chapter 4 (Bridge to Terabithia) — ELA / Reading — Completed — +10 pts earned
  3. Science Plant Cell diagram — Science — Due today at 5:00 PM — Completed · Parent review pending — +20 pts pending review; expanded detail
  4. State Symbols & Capital Research — Social Studies — Due Friday 3:30 PM — Scheduled — +15 pts
  5. Vocabulary review — ELA — Due Friday — Scheduled — +10 pts
- no `Selected`, no `Tap any task...`, no redundant labels, no decorative metadata
- expanded Science detail contains only the parent-provided instruction, `Submitted for parent review`, and `Points are added after parent review.` Do not repeat the pending point message elsewhere in this detail.

RIGHT COLUMN — minimum useful summary:
- one `Weekly progress` card with only `60% completed`, a progress bar, `45 pts available`, and one small `+20 pts pending review` line. Do not show `3 of 5` again, `Current period`, `On track`, `Confirmed points`, `2 completed tasks`, `Ready to use for rewards`, or any duplicate balance breakdown.
- one compact reward card with only `Friday Movie Night`, `45 / 70 pts`, `Need 25 more pts`, and `Ask your parent to approve reward requests.` Do not add a second rewards button or long reward description. The header Rewards item is the only rewards navigation.

REMOVE:
- Grade 5, avatar/initial, family plan/sync status, current date/week label, Current period, On track, Selected, instruction hint, repeated progress numbers, repeated point breakdown, repeated reward links, long explanatory notes, footer, engineering notes, route labels, pricing, trial, signup, login, checkout, billing, upgrade, analytics, ads, chores, LMS, AI, uploads.

ACCESSIBILITY AND LAYOUT:
- minimum 48px touch targets and visible focus states
- status uses icon + text + border, not color alone
- task titles and due information are readable on a tablet
- full-height shell with no horizontal overflow; only left task region scrolls when necessary
- use breathing room, not extra labels or invented features
