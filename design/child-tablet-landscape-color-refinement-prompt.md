Create a child-centered color refinement of the final independent Child Space landscape tablet UI. Keep the exact approved information architecture and interactions from the existing final-resolution prototype: Work/Rewards header, Today/This week working toggle, complete five-item week grouped by date, Homework/Class/Parent practice cards, class disabled before 5:30 PM, weekly progress and one reward goal. Only change visual styling and color tokens; do not add content or layout complexity.

AUDIENCE AND PRODUCT:
- Primary user is a child using a tablet, approximately elementary/middle school age.
- The interface should feel friendly, confident, encouraging, and easy to scan—not babyish, noisy, or game-like.
- Use color to create quick recognition: task type, completion state, points, reward. Never rely on color alone; retain text labels and icons.

NEW COLOR SYSTEM — warm bright base with clear semantic colors:
- App background: soft warm cream `#FFF9F0` (not gray-beige).
- Card surface: `#FFFFFF`.
- Main text: deep friendly navy `#24324A`.
- Secondary text: slate `#5B687A`; muted border `#DCE3EA`.
- Header/work selected: soft sky `#E8F3FF`; selected text `#245A91`; focus ring `#4C9AFF`.
- Homework type: blue — label background `#E8F3FF`, text/icon `#2563A6`, subtle card accent `#B9D9FA`.
- Class type: violet — label background `#F1EBFF`, text/icon `#7045B5`, subtle card accent `#D8C8FA`.
- Parent practice type: coral-orange — label background `#FFF0E6`, text/icon `#B95728`, subtle card accent `#F7C7A8`.
- Completion/success: fresh teal-green — background `#E7F7F0`, text/icon `#16805F`, strong check `#16A06F`. Use this only for completed state, not Homework type.
- Points: sunny gold — background `#FFF5D6`, text/icon `#996B00`, star/icon `#E7A928`. Use this consistently for all `+X pts` and points totals.
- Reward goal: warm golden yellow — card tint `#FFF8DF`, border `#F1D27A`, title/icon/progress `#D49316`; keep reward distinct from points badges by using gold for points and deeper amber for the reward progress bar.
- Locked/disabled class action: cool neutral blue-gray `#E8EDF2`, text/icon `#657386`, border `#C5D0DB`; clearly disabled but readable.

SEMANTIC RULES:
- Task type colors: Homework blue, Class violet, Parent practice coral-orange. Keep these colors stable in labels, icons, and subtle card edge accents across Today and This week.
- Completion is always teal-green with check icon and `Completed` text, regardless of task type. Do not use blue to mean completed Homework.
- Points always use sunny gold star/coin treatment, regardless of task type. Do not inherit the task type color for points.
- Rewards always use warm amber/gold star treatment and a lightly tinted goal card, distinct from the small points badges.
- Today/This week selected state uses sky blue, not task-type colors.
- Ensure text contrast is strong enough for tablet reading; avoid pale text on pale fills.

VISUAL TONE:
- Slightly playful through color, rounded cards, clear icons, and small celebratory accents; no gradients, neon, confetti, mascots, or excessive stickers.
- Keep the warm cream background calm so the semantic colors stand out.
- Keep headings in the existing friendly serif if legible, body text in the existing sans-serif.
- Preserve minimum 48px touch targets, visible focus states, no horizontal overflow, full-height landscape tablet shell, local task-list scroll only.
- Generate the same final HTML and screenshot assets for iPad landscape 1180×820 and Android tablet landscape 1280×800.