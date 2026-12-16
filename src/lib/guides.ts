import { GUIDES_DATA, type GeneratedGuide } from './guides-data.generated';

export type GuideFaq = { q: string; a: string };

export type Guide = Omit<GeneratedGuide, 'body'>;

/**
 * Data-driven guide registry. A guide = one MDX file in content/guides/.
 * Adding a file there automatically creates the route (/guides/<slug>),
 * the og image (scripts/generate-og.mjs), the sitemap entry and the
 * /guides index card — no other code changes.
 *
 * The registry data lives in guides-data.generated.ts — a COMMITTED module,
 * statically imported below and inlined into the Worker bundle by the
 * bundler at build time. Nothing on this path touches node:fs, process.env,
 * or the filesystem at runtime, and nothing regenerates the module at
 * publish time: publishing paths that invoke `next build` directly
 * (opennextjs-cloudflare build/preview) ship the committed copy verbatim.
 * scripts/build-guides-registry.mjs runs only at authoring/CI time, and a
 * vitest freshness test fails CI if the committed module ever drifts from
 * content/guides/*.mdx.
 *
 * ── Root cause of the /guides 500s (corrected after the 15:22 UTC retest) ──
 *
 * The earlier "stale registry for five newest slugs" diagnosis was wrong.
 * The retest proved the fault is in the RENDER path, not the data path:
 * guides whose registry entries were always present
 * (child-refuses-to-do-homework, homework-contract,
 * after-school-homework-routine) also started returning 500 on cache-miss
 * re-render, and the AFFECTED_GUIDE_DATA fallback below never changed the
 * outcome because every slug already resolved from the committed registry.
 * The actual mechanism: src/app/layout.tsx exports `dynamic =
 * 'force-dynamic'` (analytics tags are read from D1 per request), so no
 * route — /guides/* included — is prerendered at build time. The
 * static-assets incremental cache therefore has no guide HTML to serve, and
 * every guide request is an on-demand runtime render — the exact fallback
 * open-next.config.ts documents as fatal: runtime MDX compilation via
 * next-mdx-remote's compileMDX fails under workerd → 500. The homepage kept
 * working because it renders no MDX. guide-view.tsx now renders these
 * committed bodies with a self-contained workerd-safe renderer; no runtime
 * MDX compiler and no Node APIs remain on the request path. Full write-up:
 * docs/shipsite/changes/guides-500-runtime-root-cause.md.
 *
 * AFFECTED_GUIDE_DATA below is retained as belt-and-braces for the five
 * slugs that started this incident: if a future publish ever bakes a stale
 * registry, those entries still render from committed data. It is pinned to
 * content/guides/*.mdx by vitest, and with a healthy registry the exported
 * GUIDES/guideBody output is identical to the registry's.
 */
const AFFECTED_GUIDE_DATA: GeneratedGuide[] = [
  {
    slug: 'homework-chart',
    title: 'Homework Chart: How to Make One Your Kid Actually Uses',
    h1: "Homework Chart: A Parent's Step-by-Step Guide to Making One That Works",
    description: 'How to make a homework chart for your child: what to track, a worked example chart, paper vs online formats, free printable templates, and FAQ for parents of elementary kids.',
    cluster: 'tracking',
    published: '2026-12-11',
    updated: '2026-12-11',
    ogTitle: 'Homework Chart: Make One That Actually Gets Used',
    ogSubtitle: 'What to track, a worked example, and a free printable template.',
    order: 61,
    faqRender: 'manual',
    faq: [
      { q: 'What should I put on a homework chart?', a: "Behaviors your child controls, not outcomes. Good rows: starts homework by a set time, writes assignments in the planner, works the agreed block, puts finished work in the backpack, reads for 20 minutes. Three to five rows is the sweet spot — more becomes a chore to score and a blur to read. Avoid putting grades or test scores on the chart; those depend on the test, not on your child's effort that day." },
      { q: 'Is a homework chart the same as a reward chart?', a: 'Not quite. A homework chart is the tracking layer — it shows what happened this week. A reward chart adds points and prizes on top. If your child only needs to see the week to stay on track, start with a plain homework chart. If motivation is also a problem, the same chart can carry a points column, or you can pair it with a separate reward system. Keeping the two layers separate makes each easier to run and easier to phase out.' },
      { q: 'Paper or online homework chart — which is better?', a: 'Paper wins for launching: it hangs on the fridge, the whole family sees it, and young kids can mark it themselves. Online tools win for keeping: automatic point math, no forgotten scoring, and history across weeks — especially with more than one child. A practical sequence is paper for the first two weeks, then move online once the routine exists and the bottleneck becomes scoring consistently rather than seeing the week.' },
      { q: 'How long should we keep using a homework chart?', a: 'Most habits need six to eight weeks to hold on their own. Start thinning the chart around week three or four: mark only some days, switch stars for specific praise, and name the natural payoff (homework done early means the whole evening is free). When your child starts citing those reasons themselves, retire the chart. After a school break, it is normal to bring it back for a two-week refresher.' },
    ],
    body: `If you have typed "homework chart" into a search bar, you were probably standing in the same spot most parents stand in: the planner didn't get written in, a worksheet went missing, and you want something on the wall that makes the week visible before Friday's surprise. A homework chart is exactly that — a simple grid of the week with your child's homework behaviors as rows and days as columns, so nobody has to rely on memory or nagging. This guide walks through making one that survives past week two: what to track, a worked example you can copy, paper versus online formats, and a free printable template if you want the chart in your hands today.

<section>

## Want the chart now? Free printable template

Our free **[reward chart generator](/tools/reward-chart-generator)** builds a print-ready homework chart in about two minutes: your child's name, the homework behaviors you choose, days of the week, optional points and rewards — formatted to print clean on one page. No signup, no email; it prints straight from your browser. The choices it walks you through (behaviors, point values, rewards) are the same ones explained below, so read Steps 1–2 first if you have ten minutes.

For behavior-and-reward design specifically — points, prize tiers, and how to phase it all out — our [homework reward chart guide](/guides/homework-reward-chart) covers the full system, and the [printable homework chart vs app comparison](/guides/printable-homework-chart-vs-app) helps if you are torn between fridge and phone.

</section>

<section>

## What a homework chart is (and isn't)

A homework chart is a **tracking tool**, not a punishment and not a contract. Three boundaries keep it working:

- **Track behaviors, not grades.** "Started homework by 4:30" is on the chart; "got an A" is not. Grades depend on the test, the teacher, and the material — your child cannot control them day to day, and a chart they cannot influence is a chart they will ignore.
- **Homework only.** Keep chores, allowance, and screen-time rules off this grid. Blended charts are the fastest route to arguments about fairness. (The [chore chart vs homework chart comparison](/guides/chore-chart-vs-homework-chart) draws that line in detail.)
- **It is a mirror, not a salary.** A plain chart shows the week; adding points and rewards turns it into a reward system. That upgrade is sometimes exactly right — but start with the mirror and see if visibility alone fixes the problem.

If the underlying issue is that assignments themselves go missing — not just motivation — pair the chart with a proper tracking habit from our [track your child's homework guide](/guides/track-child-homework), and use the free [weekly homework schedule template](/guides/weekly-homework-schedule-template) to plan which assignment lands on which day.

</section>

<section>

## Step-by-step: making the homework chart

Budget 30 minutes, and build it *with* your child. A chart they helped design is a chart they defend.

### Step 1: Choose 3–5 homework behaviors

Pick specific, observable, positively phrased rows. "Stops dawdling" fails; "starts homework by 4:30" works, because both of you can see whether it happened. Reliable rows for elementary kids:

- Writes assignments in the planner before leaving school
- Starts homework by a set time
- Works the agreed block (e.g., 20 minutes) without leaving the table
- Puts finished work in the backpack
- Reads for 20 minutes

### Step 2: Lay out the week as a grid

Days across the top (at minimum Monday–Friday; include weekends if reading or projects spill over), behaviors down the side. Each cell is an empty box your child marks. Keep the whole thing on one page — a chart that needs scrolling or flipping has already lost.

### Step 3: Decide how a cell gets marked

This is the design decision that decides whether the chart survives. The rules must be unambiguous enough that a tired parent at 8pm scores the same as a fresh parent at 4pm. "Started within five minutes of sitting down" — clear. "Tried hard today" — not scoreable. Let your child do the marking; you confirm. A 60-second ritual at a fixed anchor (right after homework is put away, or at bedtime) is the strongest predictor that the chart is still alive in a month.

### Step 4 (optional): Add a points column

If visibility alone is not enough — the common case for kids who would rather do anything else — weight the rows by difficulty: a row your child already mostly does earns 1 point; the hard one (usually starting, or the avoided subject) earns 3. Price small daily rewards at 5–10 points and a weekly reward at 30–50. The full pricing and phase-out mechanics are in the [homework reward chart guide](/guides/homework-reward-chart).

### Step 5: Review every Sunday and rebalance

Five minutes on Sunday: look at the week together, hand out any weekly reward, and adjust. A behavior that has become automatic comes off the chart; a new challenge takes its place. A homework chart that never changes has quietly stopped teaching anything. The Sunday review is one of three weekly beats; the [weekly homework tracker guide](/guides/weekly-homework-tracker) lays out the other two — the Monday setup and the sixty-second daily check-off — for families who want the chart running as a full weekly system.

</section>

<section>

## A worked example: Mia, age 8

Mia forgets to write assignments down and stalls for an hour after school. Her chart, after a 25-minute build session with her mom:

| Behavior | Mon | Tue | Wed | Thu | Fri |
| --- | --- | --- | --- | --- | --- |
| Wrote planner before leaving school (3 pts) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Started by 4:15 (3 pts) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Worked the 20-minute block (1 pts) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Finished work in backpack (1 pts) | ☐ | ☐ | ☐ | ☐ | ☐ |

**Daily tier:** 8+ points = 15 extra minutes of show that evening. **Weekly tier:** 30+ points = choosing Saturday's family movie. **Anchor:** Mia marks each row at bedtime; Mom confirms in about a minute. Notice the design: the two hard behaviors are worth triple, which tells Mia her mother sees exactly which part is genuinely hard for her — that matters more to kids than the points themselves.

By week three, "finished work in backpack" had become automatic and came off the chart, replaced by "read 20 minutes." That rotation is the system working, not the system failing.

</section>

<section>

## Paper vs online homework charts

Both work; they fail differently.

| Factor | Paper (printable) chart | Online chart / tracker |
| --- | --- | --- |
| Setup | Print, stick on fridge — 5 minutes | Enter behaviors and days — 15 minutes |
| Visibility | Excellent — always on the wall | Only when someone opens it |
| Kid ownership | Child marks the box themselves | Child checks off; math never disputed |
| Scoring consistency | Fragile — dies when a parent forgets | Strong — automatic totals and reminders |
| Multiple kids | One sheet per child; walls fill up | One profile per child |
| History | None — last week's sheet is gone | Streaks and trends across weeks |
| Cost | Free | Free tier or small subscription |
| Best for | Ages 4–7, launching a new routine | Ages 8+, multiple kids, keeping the habit |

Our recommended sequence: **start paper for the first two weeks** — wall visibility is unbeatable for launching — then move online once the [after-school routine](/guides/after-school-homework-routine) exists and the bottleneck shifts from seeing the week to scoring it consistently. To start paper today, use the free [reward chart generator](/tools/reward-chart-generator); for a printable-vs-digital deep dive, see the [printable homework chart vs app comparison](/guides/printable-homework-chart-vs-app).

</section>

<section>

## FAQ

### What should I put on a homework chart?

Behaviors your child controls, not outcomes. Good rows: starts homework by a set time, writes assignments in the planner, works the agreed block, puts finished work in the backpack, reads for 20 minutes. Three to five rows is the sweet spot — more becomes a chore to score and a blur to read. Avoid putting grades or test scores on the chart; those depend on the test, not on your child's effort that day.

### Is a homework chart the same as a reward chart?

Not quite. A homework chart is the tracking layer — it shows what happened this week. A reward chart adds points and prizes on top. If your child only needs to see the week to stay on track, start with a plain homework chart. If motivation is also a problem, the same chart can carry a points column, or you can pair it with a separate reward system. Keeping the two layers separate makes each easier to run and easier to phase out.

### Paper or online homework chart — which is better?

Paper wins for launching: it hangs on the fridge, the whole family sees it, and young kids can mark it themselves. Online tools win for keeping: automatic point math, no forgotten scoring, and history across weeks — especially with more than one child. A practical sequence is paper for the first two weeks, then move online once the routine exists and the bottleneck becomes scoring consistently rather than seeing the week.

### How long should we keep using a homework chart?

Most habits need six to eight weeks to hold on their own. Start thinning the chart around week three or four: mark only some days, switch stars for specific praise, and name the natural payoff (homework done early means the whole evening is free). When your child starts citing those reasons themselves, retire the chart. After a school break, it is normal to bring it back for a two-week refresher.

</section>

<section>

## When the chart outgrows the paper

A homework chart solves visibility. If what you actually need is the whole system — assignments tracked automatically, points totaled without hand-math, weekly history before the Sunday review — that is the problem [Homework Tracker](/) solves: your child checks off their own tasks, the math is never disputed, and rewards are priced in advance. If you would rather run the system in this guide without maintaining it by hand, [you can create a free account here](/api/auth/google/login?redirectTo=%2Fapp%2Fprogress) — set up your first chart in about ten minutes, and phase it out whenever the habit holds on its own.

</section>`,
  },
  {
    slug: 'homework-by-age',
    title: 'Homework by Age: How Long Should Homework Take? Recommended Times 4–12',
    h1: 'Homework by Age: How Long Should Homework Take, and How Much Is Reasonable?',
    description: 'A homework-by-age guide to recommended homework time: under 10 minutes before kindergarten, the 10-minutes-per-grade rule in elementary school, ceilings and warning signs for older kids, and what to check when homework runs very late.',
    cluster: 'routine',
    published: '2026-10-23',
    updated: '2026-12-13',
    ogTitle: 'Homework by Age: Recommended Homework Times',
    ogSubtitle: 'How long should homework take by age — and what to check when it runs late.',
    order: 30,
    faqRender: 'manual',
    faq: [
      { q: 'How long should homework take at each age?', a: 'A workable rule of thumb: about 10 minutes per grade level per night (10 in 1st, 50 by 5th), plus nightly reading on top. Individual nights vary and assignments bunch, so judge by the weekly average rather than one bad Tuesday — but a 2nd grader averaging an hour, or a 5th grader averaging two, is a signal worth a teacher conversation.' },
      { q: 'How much homework is reasonable for a kindergartner or preschooler?', a: 'Under 10 minutes — and much of it is you reading together, not them producing work. At ages 4 and 5 the habit is the homework: a short packet page or sight words at the same time, in the same spot, finished before the whine starts. If a preschooler is regularly bringing home thirty-minute worksheets, that is a workload question for the teacher, not a stamina problem in your child.' },
      { q: 'What is the 10 minutes per grade rule for homework?', a: 'The classic guideline for recommended homework time: roughly 10 minutes of homework per grade level per school night — 10 minutes in 1st grade, 20 in 2nd, up to about 50 by 5th — with nightly reading riding on top of that, not inside it. It is a weekly average, not a nightly quota: assignments bunch, projects spike, and one overloaded Wednesday does not mean the workload is wrong.' },
      { q: 'How long can kids focus on homework by age?', a: 'Roughly, one minute per year of age on a single stretch is the classic guide — a 6-year-old manages 5–10 focused minutes, an 8-year-old 15-ish, a 10-year-old 20–25 — before a short break resets them. These are ranges, not rules; interest, difficulty, and time of day move them as much as age does.' },
      { q: 'At what age do kids do homework independently?', a: "It's a ladder, not a birthday: K–1 with an adult beside them, 2–3 starting alone but with a parent nearby and checking at the end, 4–5 mostly solo with an end-of-session check, and a weekly review by late elementary. Most kids reach reliable independence between 9 and 11 — with a system behind them, not just an announcement. The handoff itself has its own page: [when can kids do homework by themselves?](/guides/homework-independence) is the year-by-year ladder." },
      { q: "My child's homework takes two hours. Is that normal?", a: 'First compare it to the recommended homework time for the grade — a 3rd grader sitting 90+ minutes is well past the guideline, so something specific is wrong. Check three things in order: whether the assigned workload itself matches the grade\u2019s norm; whether stamina and timing are the problem (no decompress gap, hardest subject last, screen breaks); and whether a missing system is eating the time (assignments not written down, the folder lost, no fixed start time). If the workload truly matches classmates and the time is still double, take the weekly average to the teacher.' },
      { q: 'Why does my 8-year-old melt down over homework more than they used to?', a: "Age 8 (around 3rd grade) is a classic spike year: real homework arrives (multiple subjects, studying, projects), the worksheets stop being easy, and stamina hasn't caught up to expectations. Meltdowns at 8 are usually overload, not defiance — shorten the session, add a break every 15 minutes, and get the hardest subject done first while the tank is full." },
      { q: 'How is middle school homework different from elementary homework?', a: 'Volume, sources, and supervision. Five teachers assign through five channels instead of one, deadlines run one to two weeks instead of tomorrow, and no adult at school is tracking whether your child is keeping up. The kids who cross the bridge cleanly are the ones with a capture habit (write it down every class), a Sunday review, and a parent who watches from a distance instead of managing. Build those at 11 and 12, not in the first week of seventh grade.' },
    ],
    body: `"How long should homework take by age?" is one of the most-searched homework questions parents ask — usually at 8:30 p.m., over a math sheet that has outlived everyone's patience. The honest answer has two halves: a recommended homework time that grows roughly ten minutes per grade, and a set of warning signals that tell you when the number on any given night has stopped being normal. This page gives you both, homework by age, from preschool through the middle-school bridge.

One boundary before we start: this page is about what to *expect from your child* at each age. How much homework schools *should* assign — district policies, the research debate — is a separate question with its own page: [how much homework by grade](/guides/how-much-homework-by-grade). Expectations here; policy there.

<section>

## How Much Homework Is Reasonable at Each Age?

The recommended homework time most teachers and researchers work from is simple: about **10 minutes per grade level per school night**, with nightly reading on top of that — not inside it. That gives you a per-age target you can actually check a bad night against:

| Age | Grade | Recommended homework time (one stretch) | What homework looks like | Parent's role |
|-----|-------|-----------------------------------------|---------------------------|----------------|
| 4–5 | Pre-K / K | Under 10 min | Packet page, reading together | Co-pilot — do it beside them |
| 6 | 1st | ~10 min | One short worksheet, sight words, reading | Nearby + helping start |
| 7 | 2nd | 10–15 min | A couple of worksheets, spelling, reading | Starts it with them, checks the end |
| 8 | 3rd | ~15 min | Real homework arrives: studying, projects, multiple subjects | Structures time, breaks, hardest-first |
| 9 | 4th | 15–20 min | Long assignments, first real studying for tests | End-of-session check, weekly review |
| 10 | 5th | 20–25 min | Multi-step projects, planning ahead | Weekly review, planner coach |
| 11 | 6th | 25–30 min (up to ~60 min total load) | Multiple teachers, heavier nights | Consultant — available, not present |
| 12 | 7th | ~60 min total | Middle school load, long deadlines | Sounding board on request |

Two ways to read that column without torturing it. First, judge by the **weekly average**, not one bad Tuesday: assignments bunch, projects spike, and one overloaded Wednesday is not a signal. Second, treat the numbers as a stretch length, not a sitting length — a 7-year-old's fifteen minutes of actual work can legitimately take twenty-five clock minutes once a snack and a reset are included. A 2nd grader averaging an hour of real work, or a 5th grader averaging two, is past the guideline — that belongs in the warning-signs section below, and possibly in a teacher conversation.

</section>

<section>

## Preschool to Kindergarten: Under 10 Minutes

For ages 4 and 5, the recommended homework time is **ten minutes, maximum** — and at kindergarten it is fine for most of that to be reading together where you do most of the words. What comes home at five is a packet page, a few sight words, maybe counting practice — work sized to be finished before a five-year-old's focus runs out at eight or nine minutes.

The friction at this age is sitting, not schoolwork: silliness at minute eight is developmental, not defiance. Your job is almost entirely environmental — same time, same spot, same short sequence every day, and stop while it is still pleasant. The habit *is* the homework; the packet is just the excuse. The full playbook for this year lives in our [kindergarten homework routine guide](/guides/kindergarten-homework-routine), and if a preschooler is regularly bringing home thirty-minute worksheets, that is a workload question to raise with the teacher — not a stamina problem to drill in your child.

</section>

<section>

## Elementary School: The 10 Minutes × Grade Rule

From 1st through 5th grade, the 10-minutes-per-grade guideline is your ruler: 10 minutes in 1st, 20 in 2nd, 30 by 3rd, 40 in 4th, about 50 by 5th — reading log extra. Here is what each year actually feels like against that number:

- **6 (1st grade):** ten real minutes of decoding, sight words, and a reading log they can partly read themselves. Instructions still can't be read alone and the pencil is still slow, so "finishing near you" is the year's achievement.
- **7 (2nd grade):** ten to fifteen minutes — two worksheets, spelling sentences. This is the year memory enters the picture: forgotten papers and un-recorded assignments start, and a simple [folder system](/guides/homework-folder-system) plus a fixed [homework station](/guides/homework-station-ideas) measurably pay.
- **8 (3rd grade):** the guideline says fifteen focused minutes, but the *load* changes shape — studying, projects, multiple subjects. This is the classic meltdown year, because expectations jump while stamina lags. Structure beats sympathy: hardest subject first, a break every fifteen minutes ([the meltdown guide](/guides/homework-meltdown) has the in-the-moment script).
- **9 (4th grade):** fifteen to twenty minutes of work, but multi-night assignments arrive — the book report assigned Monday and due Friday that nine-year-olds still do entirely on Thursday night. Teach "divide by nights due."
- **10 (5th grade):** twenty to twenty-five minutes plus projects with checkpoints. This is the year system-dependent kids separate visibly from memory-dependent kids — coach the planner, run the Sunday review, and resist rescuing.

Note what the rule does *not* say: it does not say every night must hit the number exactly. It says that is the center of gravity — and that a child consistently at double the guideline is not a child who needs more grit.

</section>

<section>

## Upper Elementary to Middle School: Ceilings and Warning Signs

Past 5th grade the per-grade arithmetic softens into a ceiling: by 6th and 7th grade a realistic total load approaches **sixty minutes a night** on ordinary nights, with long-deadline projects layered on top. What matters more than the clock at this age is the shape of the signals around it:

- **The organization collapse at 11.** Almost universal, and almost never a character change: the ad-hoc system that worked at 10 breaks under assignments arriving from five teachers through five channels. Planners, a Sunday review, and a visible tracker stop being optional this year.
- **Time doubling while grades hold.** A child taking twice the recommended homework time and still producing good work is usually over-polishing or under-systemed — chasing perfection on one subject because the others feel out of control.
- **Time doubling while grades slip.** The stronger signal. That pattern says effort is leaking — into re-reading, into lost assignments, into restarting work that was never captured — and it deserves a systems fix before a work- harder talk.
- **Sunday-night dread and mystery deadlines.** Long-deadline projects that only surface the night before are a capture-habit gap, not laziness. The fix is write-it-down-every-class, checked in one weekly review.

Your job through these years flips from manager to consultant: available, asking about the week, troubleshooting — but no longer standing over the session. The graded version of that handoff, year by year, is the [homework independence ladder](/guides/homework-independence). And if what you are seeing at 10 or 12 is refusal rather than overload, that is a different axis with its own playbook in the [homework refusal guide](/guides/child-refuses-to-do-homework).

</section>

<section>

## Homework Is Running Very Late? Check These Three Things First

When homework blows past the recommended homework time for the age — every night, not just Tuesdays — diagnose in this order before assuming anything about effort:

1. **The workload itself.** Compare against the chart above and, if you can, against classmates. A 3rd grader at ninety minutes when the guideline is fifteen to twenty is a workload finding, and it goes to the teacher with your weekly average in hand — not to the child as a character critique.
2. **Stamina and timing.** The same child who fractures at twelve minutes at 7 p.m. can run twenty-five at 4:30. Check the boring physical stuff first: a real decompress gap after school, the hardest subject first while the tank is full, breaks every fifteen minutes that involve movement rather than a screen (a screen break restarts the attention clock instead of resting it).
3. **The system under the child.** A shocking share of "slow" homework is actually lost time: the assignment list that never got written down, the worksheet in the wrong folder, the start time that drifts until 6 p.m. A fixed start, one capture spot for assignments, and a visible checklist recover twenty minutes a night without the child working one minute faster.

If all three check out — workload matches, timing is sane, system is solid — and the time is still double the guideline for weeks on end, that is a genuine teacher conversation with data behind it. [The motivation guide](/guides/how-to-motivate-child-homework) covers what to do when the diagnosis lands on effort rather than any of the above.

</section>

<section>

## Lock In the Time with One Routine Chart

Recommended homework times only work when something in the house enforces them — and the cheapest enforcer is a printed routine chart on the wall, not a parent standing in the doorway. Our free **[routine checklist generator](/tools/routine-checklist-generator)** builds one in two minutes, with age templates that already encode the right rhythm:

- The **[Age 5 (K) template](/tools/routine-checklist-generator?preset=age-5)** — five steps, pictures first, no clock times, because at five the sequence is the skill. Unpack, snack, ten minutes of work, done.
- The **[Ages 9–10 template](/tools/routine-checklist-generator?preset=age-10)** — six steps with times the child fills in themselves, plus a Sunday review row, matching the year independence becomes the point.

Everything on the chart is editable before you print — swap steps, shift times to your family's actual afternoon — and it prints straight from the browser, free, no signup. Pair it with our [reward chart generator](/tools/reward-chart-generator) so finishing the routine earns something concrete; the design rules for that half live in the [homework reward chart guide](/guides/homework-reward-chart). Between the two printouts you have the whole system this page describes: the time locked in by the routine, the motivation handled by the chart.

</section>

<section>

## Frequently Asked Questions

<div>

### How long should homework take at each age?

A workable rule of thumb: about 10 minutes per grade level per night (10 in 1st, 50 by 5th), plus nightly reading on top. Individual nights vary and assignments bunch, so judge by the weekly average rather than one bad Tuesday — but a 2nd grader averaging an hour, or a 5th grader averaging two, is a signal worth a teacher conversation.

</div>

<div>

### How much homework is reasonable for a kindergartner or preschooler?

Under 10 minutes — and much of it is you reading together, not them producing work. At ages 4 and 5 the habit is the homework: a short packet page or sight words at the same time, in the same spot, finished before the whine starts. If a preschooler is regularly bringing home thirty-minute worksheets, that is a workload question for the teacher, not a stamina problem in your child.

</div>

<div>

### What is the 10 minutes per grade rule for homework?

The classic guideline for recommended homework time: roughly 10 minutes of homework per grade level per school night — 10 minutes in 1st grade, 20 in 2nd, up to about 50 by 5th — with nightly reading riding on top of that, not inside it. It is a weekly average, not a nightly quota: assignments bunch, projects spike, and one overloaded Wednesday does not mean the workload is wrong.

</div>

<div>

### How long can kids focus on homework by age?

Roughly, one minute per year of age on a single stretch is the classic guide — a 6-year-old manages 5–10 focused minutes, an 8-year-old 15-ish, a 10-year-old 20–25 — before a short break resets them. These are ranges, not rules; interest, difficulty, and time of day move them as much as age does.

</div>

<div>

### At what age do kids do homework independently?

It's a ladder, not a birthday: K–1 with an adult beside them, 2–3 starting alone but with a parent nearby and checking at the end, 4–5 mostly solo with an end-of-session check, and a weekly review by late elementary. Most kids reach reliable independence between 9 and 11 — with a system behind them, not just an announcement. The handoff itself has its own page: [when can kids do homework by themselves?](/guides/homework-independence) is the year-by-year ladder.

</div>

<div>

### My child's homework takes two hours. Is that normal?

First compare it to the recommended homework time for the grade — a 3rd grader sitting 90+ minutes is well past the guideline, so something specific is wrong. Check three things in order: whether the assigned workload itself matches the grade's norm; whether stamina and timing are the problem (no decompress gap, hardest subject last, screen breaks); and whether a missing system is eating the time (assignments not written down, the folder lost, no fixed start time). If the workload truly matches classmates and the time is still double, take the weekly average to the teacher.

</div>

<div>

### Why does my 8-year-old melt down over homework more than they used to?

Age 8 (around 3rd grade) is a classic spike year: real homework arrives (multiple subjects, studying, projects), the worksheets stop being easy, and stamina hasn't caught up to expectations. Meltdowns at 8 are usually overload, not defiance — shorten the session, add a break every 15 minutes, and get the hardest subject done first while the tank is full.

</div>

<div>

### How is middle school homework different from elementary homework?

Volume, sources, and supervision. Five teachers assign through five channels instead of one, deadlines run one to two weeks instead of tomorrow, and no adult at school is tracking whether your child is keeping up. The kids who cross the bridge cleanly are the ones with a capture habit (write it down every class), a Sunday review, and a parent who watches from a distance instead of managing. Build those at 11 and 12, not in the first week of seventh grade.

</div>

</section>`,
  },
  {
    slug: 'homework-assignment-tracker',
    title: "Homework Assignment Tracker: How Parents Can Track Their Child's Assignments",
    h1: "Homework Assignment Tracker: A Parent's Guide to Tracking Assignments",
    description: 'How to set up a homework assignment tracker for your elementary-age child, printable vs online tools compared honestly, and the FAQs parents ask before starting.',
    cluster: 'tracking',
    published: '2026-12-11',
    updated: '2026-12-11',
    ogTitle: 'Homework Assignment Tracker for Parents',
    ogSubtitle: "How to track your child's assignments — paper vs online compared, with a setup that sticks.",
    order: 41,
    faqRender: 'manual',
    faq: [
      { q: 'What is a homework assignment tracker?', a: 'A homework assignment tracker is any system that records which assignments were given, which are done, and which are slipping — visible to both parent and child. For elementary-age kids it is usually a weekly paper chart or a simple online tool the parent sets up; it is a family system, not a student planner.' },
      { q: 'Paper or online: which homework assignment tracker should I use?', a: 'Start with paper if you have one child, one main caregiver, and a child aged roughly 5–7 — wall visibility launches the habit fastest. Move online when two adults need the same view, the nightly point-tallying becomes a chore, or a second child doubles the sheets on the wall. The mechanics matter more than the medium.' },
      { q: 'How is an assignment tracker different from a planner?', a: 'A planner is where assignments get written down — usually by the student, for the student. An assignment tracker is where completion gets recorded and reviewed — usually by a parent. Young children rarely maintain a planner on their own, so for elementary families the tracker is the piece that actually gets used.' },
      { q: 'How much time does maintaining a tracker take?', a: 'Setup takes 20–30 minutes done with your child; upkeep should be five to ten minutes a week plus a sixty-second daily check-in attached to an existing routine. If it takes longer, the tracker is over-engineered — cut tasks until maintenance fits one short session.' },
      { q: 'My child keeps forgetting to write assignments down. What do I do?', a: "Lean on recurring tasks first. Most elementary weeks are 80% repeating work — a reading log, math sheets, a Friday spelling test — so set those once in the tracker and only add one-offs you know about from the teacher or school portal. The tracker's job is to make the week visible, not to capture every last assignment perfectly." },
    ],
    body: `If you have searched for a homework assignment tracker, you have probably noticed that most results are built for college students: notion templates, syllabus trackers, assignment spreadsheets with due-date columns for five courses. This guide is the other version — a homework assignment tracker for parents of elementary-age kids, where the real problem is not remembering assignments but knowing, without asking every night, whether homework is actually getting done.

Below you will find what to track, how to set the tracker up in about twenty minutes, an honest comparison of paper versus online tools, and the questions parents ask most. If you are still deciding whether you need a tracking system at all, start with our [guide to tracking your child's homework](/guides/track-child-homework); for the full setup walkthrough of one popular option, see the [homework tracker guide](/guides/homework-tracker).

<section>

## What a homework assignment tracker actually does

A good assignment tracker answers three questions at a glance:

1. **What was assigned this week?** Tasks, subjects, due dates.
2. **What is done?** Marked by the child, not inferred by the parent.
3. **What is slipping?** Overdue, unfinished, or quietly avoided — visible before it becomes a report-card problem.

Notice who the tracker serves. Your child does the homework; the *problem* the tracker solves is yours: knowing the state of the week without the nightly "is it done?" loop. That is why student-oriented trackers — planners, school portal logins, five-column spreadsheets — underperform for a seven-year-old. They assume a disciplined self-manager who does not exist yet.

</section>

<section>

## How to track your child's assignments, step by step

Budget twenty to thirty minutes, and build it **with** your child. A tracker they helped build is a tracker they defend; one imposed on them is ignored by week three.

### Step 1: List the recurring assignments first

Write down what repeats every week: the reading log Monday–Thursday, math practice sheets, the Friday spelling test, twenty minutes of nightly reading. Recurring tasks are the backbone of an elementary tracker — they cover most of the week, and setting them once means you never retype them. Add known one-offs (a book report due Thursday) on top. Where do assignments come from if your child forgets to write them down? Check the teacher's weekly email or the school portal, and treat the tracker as the family-visible copy — the portal shows what was assigned; the tracker shows what happened.

### Step 2: Keep tasks concrete and child-sized

"Do your homework" is not a task a child can check off. "Spelling p. 14" and "20 min reading" are. Every row should let your child know, without asking you, whether it is finished. If a task needs a parent's interpretation, split it until it doesn't.

### Step 3: Decide who marks what, and when

The single most important rule: **the child makes the mark.** Checking off their own completed work is the ownership mechanic that makes any tracker stick; a tracker only the parent updates is a log, not a habit. Attach the check-in to an anchor that already exists — right after the backpack is zipped, or at bedtime — and keep it to sixty seconds.

### Step 4: Add points, sized by difficulty

Routine items earn 1 point; the genuinely hard one — usually starting on time, or the subject your child avoids — earns 2–3. Difficulty-weighted points tell your child you see which parts are actually hard, which lands better than the points themselves. Then agree on what points buy: a small daily tier and a weekly tier, with rewards your child names. The full points-and-rewards design is covered in our [homework reward chart guide](/guides/homework-reward-chart).

### Step 5: Review weekly for ten minutes

Sunday, count points, pay the weekly reward if earned, retire anything that has become automatic, and set the new week. Ten minutes a week is the whole maintenance budget — if it takes longer, cut tasks. For that weekly rhythm written out as a copy-today template — Monday setup, daily check-offs, weekend review — see our [weekly homework tracker guide](/guides/weekly-homework-tracker).

</section>

<section>

## Paper vs online homework assignment trackers: an honest comparison

Both work; they fail differently. The comparison that matters:

| Factor | Paper tracker | Online tracker |
| --- | --- | --- |
| Setup | Print and go — minutes | Initial task entry, then recurring tasks carry over |
| Visibility | Excellent — on the wall, seen all day | Good — but only when someone opens it |
| Child's ownership | High — crossing off a physical box is satisfying | High — if the child checks off their own tasks |
| Two caregivers | Weak — one wall, one house | Strong — both adults see the same live week |
| Points math | Manual — you tally nightly, and drift kills it | Automatic — totals and streaks never in dispute |
| Multiple kids | One sheet per child; walls fill up | Per-child views plus one parent overview |
| History | Lost with last week's sheet | Kept — trends show what is sticking |
| Best for | Ages 5–7, one child, short sprints | Ages 8+, multiple kids, two households, points systems |

The honest sequencing most families land on: **start paper, move online when paper stalls.** Paper's wall visibility is unbeatable for the first two weeks; paper's week-three failure — nobody re-tallies, the sheet goes stale — is the predictable limit of the medium, not a flaw in your family. The medium choice deserves its own article: [printable homework chart vs app](/guides/printable-homework-chart-vs-app) settles it in depth, and our [homework chart guide](/guides/homework-chart) covers the chart format specifically.

If you want the printable version today, the free **[reward chart generator](/tools/reward-chart-generator)** builds a print-ready assignment chart — your tasks, your child's name, your point values — in about two minutes, and it prints straight from the browser, no email required.

If you would rather skip the ladder to a system that maintains itself, [Homework Tracker](/), the web planner this site is built around, runs the same structure online: parent enters the week's assignments, the child checks off their own work, points tally themselves, and both caregivers see the same week — no install, no child account needed.

</section>

<section>

## Frequently Asked Questions

<div>

### What is a homework assignment tracker?

A homework assignment tracker is any system that records which assignments were given, which are done, and which are slipping — visible to both parent and child. For elementary-age kids it is usually a weekly paper chart or a simple online tool the parent sets up; it is a family system, not a student planner.

</div>

<div>

### Paper or online: which homework assignment tracker should I use?

Start with paper if you have one child, one main caregiver, and a child aged roughly 5–7 — wall visibility launches the habit fastest. Move online when two adults need the same view, the nightly point-tallying becomes a chore, or a second child doubles the sheets on the wall. The mechanics matter more than the medium.

</div>

<div>

### How is an assignment tracker different from a planner?

A planner is where assignments get written down — usually by the student, for the student. An assignment tracker is where completion gets recorded and reviewed — usually by a parent. Young children rarely maintain a planner on their own, so for elementary families the tracker is the piece that actually gets used.

</div>

<div>

### How much time does maintaining a tracker take?

Setup takes 20–30 minutes done with your child; upkeep should be five to ten minutes a week plus a sixty-second daily check-in attached to an existing routine. If it takes longer, the tracker is over-engineered — cut tasks until maintenance fits one short session.

</div>

<div>

### My child keeps forgetting to write assignments down. What do I do?

Lean on recurring tasks first. Most elementary weeks are 80% repeating work — a reading log, math sheets, a Friday spelling test — so set those once in the tracker and only add one-offs you know about from the teacher or school portal. The tracker's job is to make the week visible, not to capture every last assignment perfectly.

</div>

</section>

<section>

## Start this week, start small

Print one chart, list the week's recurring assignments, let your child make the marks, and hold a ten-minute Sunday review. That is a complete homework assignment tracker — no app purchase required. When the paper version stalls (it will, and that is normal), the free [reward chart generator](/tools/reward-chart-generator) rebuilds the printable in two minutes, or you can move the whole system onto [Homework Tracker](/) where the points add themselves up and both adults always see the same week.

</section>`,
  },
  {
    slug: 'homework-tracker',
    title: 'Homework Tracker: What It Is and How to Set One Up for Your Child',
    h1: "Homework Tracker: The Parent's Guide to Setting One Up That Actually Sticks",
    description: "What a homework tracker is and who it's for, a step-by-step setup for your child, printable vs online compared, and how to combine it with a routine checklist and reward chart.",
    cluster: 'tracking',
    published: '2026-12-01',
    updated: '2026-12-01',
    ogTitle: 'Homework Tracker: Set One Up That Actually Sticks',
    ogSubtitle: 'What it is, a step-by-step setup, printable vs online, and how it fits with routines and rewards.',
    order: 38,
    faqRender: 'manual',
    faq: [
      { q: 'What exactly is a homework tracker?', a: "A homework tracker is any system that records what homework was assigned, what is done, and what is slipping — visible to both you and your child. It can be a paper chart, a spreadsheet, or a shared online tool. The tracker's job is not to remind your child of every assignment (the school portal does that); its job is to make the week visible so you stop relying on the nightly 'is your homework done?' loop." },
      { q: 'Is a homework tracker the same as a homework planner?', a: "Close, but not the same. A planner is where assignments get written down — usually by the student, for the student. A tracker is where completion gets recorded and reviewed — usually set up by a parent, for the family. For elementary-age kids the tracker matters more, because young children rarely maintain a planner on their own. Many families use both: the planner captures what's assigned, the tracker captures what actually happened." },
      { q: 'Should I use a printable homework tracker or an online one?', a: 'Start printable if you have one child, one caregiver doing the tracking, and a child aged roughly 5–7 — wall visibility is unbeatable for launching the habit. Move online when two adults need to see the same week, points and rewards get complicated enough to argue about, or the paper chart stops being updated. The medium matters less than the mechanics: child checks their own work, parent sees the week, points tally themselves.' },
      { q: 'How do I get my child to actually use the tracker?', a: 'Three rules: the child makes the mark themselves (checking a box they made beats a parent\'s tick every time), the first reward is reachable within a day or two, and scoring happens at the same fixed time daily. If interest fades after a fair launch, the problem is usually the rewards on offer or homework difficulty — not the tracker itself.' },
      { q: 'How long does it take to set up a homework tracker?', a: 'About 20–30 minutes for the initial setup — choosing behaviors, building the week\'s grid or task list, agreeing on points and rewards with your child — and then five to ten minutes a week to maintain if the system is designed well. If upkeep takes longer than that, the tracker is over-engineered: cut behaviors until the maintenance fits into one short session.' },
    ],
    body: `A homework tracker is the simplest idea in family homework management: one place where the week's assignments, what is done, and what is slipping are all visible — to you and to your child. Yet most searches for "homework tracker" surface tools built for students, and most setups fail within a month. This guide covers what a homework tracker actually is, who it's for (spoiler: parents of elementary-age kids, more than the kids themselves), how to set one up step by step, whether paper or online fits your family, and how to wire it into a routine checklist and a reward chart so the whole system holds past October.

If you are comparing tracking methods from scratch — school portal, paper planner, shared doc, dedicated tracker — start with our [guide to tracking your child's homework](/guides/track-child-homework); this page is the setup manual for whichever tracker you pick. For two narrower questions, our [homework assignment tracker guide](/guides/homework-assignment-tracker) covers keeping daily assignment lists from slipping, and our [homework chart guide](/guides/homework-chart) shows the simplest paper version.

<section>

## What a homework tracker is — and who it's really for

A homework tracker is a system that answers three questions at a glance:

1. **What was assigned this week?** Tasks, subjects, due dates.
2. **What is done?** Marked by the child, not inferred by the parent.
3. **What is slipping?** Overdue, unfinished, or quietly avoided — visible before it becomes a report-card problem.

Notice who the tracker is built for. The child does the homework; the *problem* the tracker solves belongs to the parent: knowing the state of the week without asking "is it done?" every night. That is why the best homework tracker for a family looks different from the best planner for a middle schooler. Student planners assume one disciplined user who enters their own assignments — a person who, for a seven-year-old, does not exist. Our [homework tracker buyer's guide for parents](/guides/homework-tracker-for-parents) covers how parent-side and student-side tools differ in depth.

A tracker is most worth setting up when at least one of these is true:

- You have more than one child, and assignments live in your head instead of anywhere visible.
- Two adults share supervision and never quite see the same picture.
- Homework is a nightly negotiation, and you cannot tell whether effort is actually happening.
- The school portal shows what was assigned but never what was finished.

If none of those apply — one child, one caregiver, a routine that already runs itself — you may not need a tracker at all, and that is a fine answer.

</section>

<section>

## How to set up a homework tracker for your child, step by step

Budget twenty to thirty minutes for the setup, and do it **with** your child, not for them. A tracker they helped build is a tracker they defend; one imposed on them is one they ignore by week three.

### Step 1: List the week's recurring tasks

Before anything else, write down what repeats: reading log Monday–Thursday, math practice sheets, spelling test on Friday, the standing twenty-minutes-of-reading. Recurring tasks are the backbone of the tracker — they are eighty percent of most elementary weeks, and setting them once instead of retyping them weekly is what keeps maintenance cheap. Add known one-off assignments (a book report due Thursday) on top.

### Step 2: Keep tasks concrete and child-sized

"Do your homework" is not a task a child can check off. "Spelling p. 14" and "20 min reading" are. Every row should be something your child can look at and know, without asking you, whether it is finished. If a task needs a parent's interpretation, split it until it doesn't.

### Step 3: Give each task a point value by difficulty

Routine items earn 1 point; the genuinely hard one — usually starting on time, or the subject your child avoids — earns 2–3. Difficulty-weighted points tell your child you see which parts are actually hard, which lands better than the points themselves. (Why points work at all, and how to keep the economy healthy, is covered in our [token economy guide](/guides/token-economy-for-kids).)

### Step 4: Decide who marks what, and when

The single most important rule: **the child makes the mark.** Checking off their own completed work is the ownership mechanic that makes any tracker — paper or digital — stick; a tracker only the parent updates is a log, not a habit. Attach the daily check-in to an anchor that already exists (right homework is put away, or at bedtime) and keep it to sixty seconds. Consistency of scoring, more than any design choice, predicts whether the tracker survives the month.

### Step 5: Agree on what points buy

Set a small daily tier (5–10 points: extra bedtime story, fifteen minutes of screen time) and a weekly tier (30–50 points: movie night, park trip, picking Friday dinner). Let your child name the rewards — a chart paying in rewards *you* find sensible will never compete with rewards *they* want. Our [homework reward chart guide](/guides/homework-reward-chart) walks the full points-and-rewards design in detail.

### Step 6: Review every Sunday for ten minutes

Count the week's points, pay out the weekly reward if earned, retire any behavior that has become automatic, and slot in the new week's tasks. Our free [weekly homework schedule template](/guides/weekly-homework-schedule-template) gives you the grid for exactly this session. A tracker that never changes has quietly stopped teaching.

That is the entire setup. Everything after this section is about which *medium* the tracker lives in and how to keep it alive.

</section>

<section>

## Printable vs online homework tracker: an honest comparison

Both media work; they fail differently. Here is the comparison that matters.

| Factor | Printable tracker | Online tracker |
| --- | --- | --- |
| Setup | Print and go — minutes | Initial task entry, then recurring tasks carry over |
| Visibility | Excellent — on the wall, whole family sees it all day | Good — but only when someone opens it |
| Child's ownership | High — crossing off a physical box is satisfying | High — if the child checks off their own tasks |
| Two caregivers | Weak — one wall, one house | Strong — both adults see the same live week |
| Points math | Manual — you tally nightly, and drift kills it | Automatic — totals and streaks never in dispute |
| Multiple kids | One sheet per child; walls fill up | Per-child views plus one parent overview |
| History | Lost — last week's sheet is gone | Kept — streaks and trends show what's sticking |
| Cost | Free (paper and ink) | Free tier or small subscription |
| Best for | Ages 5–7, one child, short sprints | Ages 8+, multiple kids, two households, points systems |

The honest sequencing most families land on: **start printable, move online when paper stalls.** Paper's wall visibility is unbeatable for launching a habit in the first two weeks — and paper's week-three failure (nobody re-tallies, the sheet goes stale, the chart becomes a decoration) is not a flaw in your family, it is the predictable limit of the medium. If you want the printable version, our free **[reward chart generator](/tools/reward-chart-generator)** builds a print-ready chart with your behaviors, your child's name, and your point values in about two minutes — no email required, it prints straight from the browser.

Move online when any of these happens: a second adult needs the same view from somewhere else, the nightly point-tallying becomes a chore nobody does, a second child doubles the sheets on the wall, or you want the history — what actually got done over a month, not just this week. The full medium decision is its own article: [printable homework chart vs app](/guides/printable-homework-chart-vs-app). And if you are technically inclined, our [Google Sheets homework tracker build](/guides/google-sheets-homework-tracker) is the middle rung: free, shareable, and honest about its own limits.

If you would rather skip the ladder, [Homework Tracker](/), our free-to-try web planner, runs the same structure online — parent enters the week's tasks, the child checks off their own work in a simple view, points tally themselves, and both caregivers see the same week — with no install and no child account needed.

</section>

<section>

## Combining the tracker with a routine checklist and a reward chart

A tracker rarely survives alone. The families whose systems last past November are running three small pieces that reinforce each other:

**The after-school routine checklist** answers *when* homework happens. Same sequence every day — snack, reset, homework, free play — so starting is not a daily negotiation. A tracker layered onto a nonexistent routine just documents the chaos; fix the sequence first, and our [after-school homework routine guide](/guides/after-school-homework-routine) walks that build. The routine produces the anchor moment (homework done → check the tracker) that keeps scoring consistent.

**The reward chart** answers *why bother*. Points earned in the tracker spend on rewards the family agreed on in advance — the pre-agreed contract form that behavioral research supports, rather than in-the-moment bribery. Our [homework reward chart guide](/guides/homework-reward-chart) covers setting behaviors, pricing points by difficulty, and matching rewards to age; the free [reward chart generator](/tools/reward-chart-generator) prints the paper version, and the tracker's automatic totals keep the math from ever being disputed.

**The tracker** itself answers *what and how much* — the visible week that the routine feeds and the reward economy draws from. Keep the boundaries clean: the routine checklist lives by the door or the fridge and never touches points; the reward chart holds only the exchange rates; the tracker holds only tasks and completion. When everything lives in one overloaded chart, none of it gets maintained.

One boundary worth stating plainly: this system is for homework behaviors. Chores, allowance, and general household conduct are a different ledger with different rules — the [chore chart vs homework chart comparison](/guides/chore-chart-vs-homework-chart) draws that line if you are tempted to merge them.

</section>

<section>

## Frequently Asked Questions

<div>

### What exactly is a homework tracker?

A homework tracker is any system that records what homework was assigned, what is done, and what is slipping — visible to both you and your child. It can be a paper chart, a spreadsheet, or a shared online tool. The tracker's job is not to remind your child of every assignment (the school portal does that); its job is to make the week visible so you stop relying on the nightly "is your homework done?" loop.

</div>

<div>

### Is a homework tracker the same as a homework planner?

Close, but not the same. A planner is where assignments get written down — usually by the student, for the student. A tracker is where completion gets recorded and reviewed — usually set up by a parent, for the family. For elementary-age kids the tracker matters more, because young children rarely maintain a planner on their own. Many families use both: the planner captures what's assigned, the tracker captures what actually happened.

</div>

<div>

### Should I use a printable homework tracker or an online one?

Start printable if you have one child, one caregiver doing the tracking, and a child aged roughly 5–7 — wall visibility is unbeatable for launching the habit. Move online when two adults need to see the same week, points and rewards get complicated enough to argue about, or the paper chart stops being updated. The medium matters less than the mechanics: child checks their own work, parent sees the week, points tally themselves.

</div>

<div>

### How do I get my child to actually use the tracker?

Three rules: the child makes the mark themselves (checking a box they made beats a parent's tick every time), the first reward is reachable within a day or two, and scoring happens at the same fixed time daily. If interest fades after a fair launch, the problem is usually the rewards on offer or homework difficulty — not the tracker itself.

</div>

<div>

### How long does it take to set up a homework tracker?

About 20–30 minutes for the initial setup — choosing behaviors, building the week's grid or task list, agreeing on points and rewards with your child — and then five to ten minutes a week to maintain if the system is designed well. If upkeep takes longer than that, the tracker is over-engineered: cut behaviors until the maintenance fits into one short session.

</div>

</section>

<section>

## Start where your family is

You do not need the perfect system on day one. Print a simple chart this week — the free [reward chart generator](/tools/reward-chart-generator) takes two minutes — run the Sunday review, and see what breaks first. What breaks first tells you what to upgrade: if the tallying dies, the points need automating; if the wall chart gets ignored, the week needs to move somewhere both adults actually look. That upgrade path, when you want it, is exactly what [Homework Tracker](/), the planner this site is built around, handles — but the paper version in your kitchen for two weeks is a genuinely good start, not a consolation prize.

</section>`,
  },
  {
    slug: 'adhd-homework-guide',
    title: 'ADHD and Homework: A Parent’s Guide to Routines, Charts, and Rewards',
    h1: 'ADHD and Homework: Routines, Reward Charts, and Tools That Help',
    description: 'Why homework is harder with ADHD — executive function in plain English — plus ADHD-friendly routines, faster-feedback reward charts, and when to bring in professionals.',
    cluster: 'routine',
    published: '2026-10-01',
    updated: '2026-10-25',
    ogTitle: 'ADHD and Homework: Routines That Help',
    ogSubtitle: 'Charts, rewards, and tools for ADHD brains.',
    order: 5,
    faqRender: 'manual',
    faq: [
      { q: 'Is my child with ADHD just being lazy about homework?', a: "No. What looks like laziness is usually a skill gap in executive function — starting tasks, holding instructions in mind, and sensing time. A child who can hyperfocus on a video game but cannot start a math sheet is not choosing effort selectively; the game delivers constant feedback and novelty while the worksheet does not. Treat the missing skill as the problem, teach it through structure and routine, and save the word “lazy” for never — it does not diagnose anything and it poisons the partnership you need." },
      { q: 'How long should a homework session be for a child with ADHD?', a: 'Shorter than you think, with movement between blocks. A working range many families land on is 10 to 20 minutes of focused work per block for elementary ages, with a 5-minute movement break, then another block — and stopping to reassess if the session has dissolved into tears. Watch your child rather than the clock: the right length is the one that ends before the meltdown, not after. Two good blocks beat one heroic hour that takes everyone three hours to recover from.' },
      { q: 'Do reward charts really work for ADHD, or do they become a crutch?', a: 'They work better for ADHD than for almost any other group — immediate, visible, frequent feedback suits how ADHD brains respond to consequences — but they are not automatic. The chart must pay out fast (same day, not end of week), price tiny steps rather than grand outcomes, and be faded deliberately once habits hold. If a chart has run for months with no change in the underlying routine, it is decoration, not intervention.' },
      { q: 'Should homework struggles mean I get my child evaluated for ADHD?', a: 'If homework battles are severe, persistent across settings (home and school both), and paired with other signs — chronic forgetfulness, inability to finish time-bound tasks, impulsive behavior — a conversation with your pediatrician or a licensed mental health professional is a reasonable next step, and earlier is easier than later. Only a qualified clinician can evaluate and diagnose ADHD; a parent guide cannot. Evaluation is information, not a verdict — it opens the door to school accommodations and better-matched strategies.' },
      { q: 'What homework accommodations help a child with ADHD?', a: 'The ones families ask for most: shortened or chunked assignments, extended time, a reduced-distraction setting for tests, movement breaks, and teacher check-ins that catch missing work before it snowballs. In the US, formal versions of these live in a 504 plan or IEP, and parents can request an evaluation in writing without waiting for a diagnosis conversation to finish. The step-by-step parent process — what to ask for, in what order, and what the school needs from you — is in our homework accommodations guide.' },
      { q: 'What if none of these strategies work for my child?', a: 'Some children burn through every chart and timer on this list — that is a normal outcome, not a parenting failure, and it usually means the bottleneck is elsewhere: an unrecognized learning difficulty, anxiety, sleep problems, or a plan that was too ambitious to survive a real Tuesday. Strip the system back to one small habit, check whether the work itself is too hard, and bring in your pediatrician or a mental health professional if the pattern persists. Strategy toolbox, not therapy — and the toolbox gets refilled by clinicians when the home tools run out.' },
    ],
    body: `Homework is harder for children with ADHD because the assignment is only half the job — the other half is executive function skills (starting tasks, holding instructions in mind, sensing time) that ADHD directly affects. What works is externalizing those skills: a fixed routine, short timed work blocks, immediate small rewards, and charts that give feedback in minutes rather than days. None of it is a treatment and none of it works for every child — but assembled patiently, this toolbox changes the tone of most evenings.

This guide walks through why ADHD makes homework such a flashpoint, then builds the practical layers on top: routine, timers, body doubling, reward design, chart design, tools worth buying, and the point at which you hand part of the job to professionals. Throughout, one framing rule: your child is not lazy, and this is not a discipline problem. It is a skills problem, and skills can be scaffolded.

<section>

## Why homework is harder with ADHD

A homework session makes demands that are almost perfectly wrong for an ADHD brain. It is long-delayed in its payoff, self-directed, boring by design, and dependent on quietly holding a plan in mind while resisting everything more interesting within arm’s reach. A child who behaves beautifully in a structured classroom can fall apart at the kitchen table — not because the table is harder, but because it is *less structured*, and structure is what was doing the heavy lifting.

The clinical term for the skills in question is **executive function** — the brain’s management layer. Organizations like CHADD (Children and Adults with Attention-Deficit/Hyperactivity Disorder) and the CDC both describe ADHD as a developmental condition whose core features include inattention, impulsivity, and, in practice, weaker executive functioning. You do not need the clinical literature to see it. You need only three plain-English translations.

**Working memory** is the mental notepad that holds instructions while you act on them. A child with a shaky notepad hears “do the odd problems, then write your spelling words twice” and, ninety seconds later, is staring at the page wondering what came after “odd.” The assignment was not refused — it evaporated.

**Time perception** — what parents call “time blindness” — is the inability to feel time passing or to size up how long a task will take. “You have thirty minutes left” lands like “you have some abstract quantity left.” This is why the backpack gets packed at 7:58 a.m. in a panic: the evening genuinely felt infinite at 6 p.m.

**Task initiation** is the ability to begin something uninteresting. Not the willingness — the ability. Parents of children with ADHD describe the same maddening pattern: the child wants to be done, knows the work takes ten minutes, and still cannot generate the first move toward it. That gap between wanting and starting is neurological, not moral, and no lecture has ever closed it.

Add emotional regulation to the pile — frustration that spikes fast over a mistake — and you get the nightly ritual many readers will recognize: avoidance, tears, homework back in the bag unfinished. The American Academy of Pediatrics recommends behavioral treatment strategies — structure, routines, positive reinforcement, and parent training in these techniques — as frontline tools for managing ADHD in children. That is what this guide is a sampler of.

One more reframe before the practical sections, because everything downstream depends on it: **a missing skill is not a bad attitude**. You would not call a child lazy for being unable to reach a shelf. The shelf here is invisible, which makes it easier to mistake for defiance — but the response to a short shelf is a step stool, not a lecture. Everything below is a step stool.

</section>

<section>

## The routine: structure, timers, and body doubling

Executive function is internal, and you cannot install it by asking. What you can do is **externalize** it — move the plan out of your child’s head and into the environment, the same way glasses externalize focusing. A routine is the frame everything else hangs on, and for ADHD families it earns its keep through one property: *sameness*. The same time, the same place, the same sequence, every school day, until starting requires no decision at all.

Anchor the routine to something that already happens — a snack, a timer going off — rather than to a clock time alone. “After snack, backpack opens at the desk” beats “homework at 4:00” for a child who cannot feel four o’clock. Build in a movement break between school and work; expecting a child who has sat still for six hours to sit still for a seventh, immediately, is fighting biology. If you are building this scaffold from zero, our  [after-school homework routine guide](/guides/after-school-homework-routine)  walks through the full sequence, including the decompression window and the reset ritual.

**Timers are the single highest-leverage tool** in the ADHD homework kit, because they convert abstract time into something a child can see and hear. A visual timer — the kind with a shrinking colored disk — is even better: it makes “how much is left” a question the eyes can answer. Work in short blocks with breaks (the popular recipe of focused work plus short breaks was built on exactly this logic), and let the timer — not your voice — announce the end of the block. A child who would argue with you for ten minutes will shrug at a kitchen timer.

**Body doubling** is the practice of simply being present while your child works — doing your own paperwork, reading, cooking nearby — without hovering or correcting. Many people with ADHD find that another calm body in the room supplies the activation energy that internal willpower cannot. It is one of the most commonly recommended informal strategies in ADHD communities precisely because it is free, and it doubles as connection: you are with them, not over them.

Honest caveat, because it matters: routines take weeks of consistency to stick, and they collapse during illness, travel, and chaotic weeks — expect it and restart without ceremony. Some children fight structure itself at first, harder than they ever fought the homework. If three honest weeks of one routine produces only warfare, the routine is wrong-sized or something else is going on, and both of those have answers later in this guide.

</section>

<section>

## Why immediate rewards matter more for ADHD brains

Here is the operational difference between an ADHD brain and a neurotypical one, in one sentence: consequences that arrive later have less pull, and consequences that arrive *now* have proportionally more. Researchers who study ADHD sometimes describe this as a bias toward immediate over delayed reward, and it explains why “a good report card in nine weeks” motivates an ADHD child about as effectively as a promise of retirement savings motivates a seven-year-old. The payoff is real, but it is invisible from where your child stands.

This is why traditional parenting logic misfires. “Work now, benefit later” is precisely the trade an ADHD brain is built to decline. The fix is not to wish the wiring were different but to **shorten the distance between effort and payoff**: points earned the moment a block is finished, a small privilege that same evening, progress on a chart your child can watch move today. You are not bribing — you are moving the finish line to where your child can actually see it. (For the bigger picture — autonomy, competence, and why pressure backfires — our guide to [motivating kids to do homework](/guides/how-to-motivate-child-homework) goes deeper.)

The behavioral science here is deep. Token economies — systems where effort earns points exchangeable for rewards — became a standard component of behavioral interventions for ADHD in classrooms and clinics precisely because immediate, concrete feedback suits how affected children respond to consequences. Our  [guide to token economies for kids](/guides/token-economy-for-kids)  covers the research lineage and the honest limits (including the intrinsic-motivation caveats) in full depth; the short version is that for ADHD households, faster and smaller beats bigger and later.

Two design rules follow. First, **pay for process, not outcomes**: starting on time, working the block, packing the bag — all controllable tonight — rather than grades, which your child only partly controls. Second, **keep the first payout within hours**. A system where Saturday’s prize depends on five good days is a system with five chances to fail before the first reward; a system with a small same-day payoff plus a weekly bonus has five small wins built in.

And the counterexample, stated plainly: rewards are not a cure, and a subset of children greet every chart with indifference or treat the negotiation as a new sport. Rewards amplify good structure; they do not replace it, and they cannot pay a child past a skill they genuinely lack or work that is genuinely too hard. If the reward layer is not moving the needle after a real trial, the problem is usually one layer down.

</section>

<section>

## Building an ADHD-friendly chart: smaller steps, faster feedback

A standard reward chart fails a child with ADHD in two predictable ways: the steps are too big (“do all homework” is a dozen hidden tasks wearing a trench coat) and the feedback is too slow (a sticker at bedtime for a day that started sixteen hours ago). The ADHD-friendly version inverts both.

**Break tasks down until each step is one action.** Not “do the reading worksheet” but: worksheet out of folder, name on it, read the directions aloud, do problems 1–3, break, problems 4–6. This granularity feels absurd to adults, and it is exactly right for a child whose task-initiation machinery needs a small enough first move to clear the activation threshold. The blank page is the enemy; the tiny first step is the door. (When the load itself needs right-sizing at the source — shorter assignments, extended time, formalized with the school — that is the accommodation conversation, and the [homework accommodations guide](/guides/homework-accommodations) walks the parent-side process step by step.)

**Make feedback immediate and let your child deliver it.** The checkmark goes on the chart the moment the block ends — your child marks it, you confirm it. Ownership matters: a chart your child fills in is a scoreboard; a chart you fill in is another adult keeping tabs. Keep the chart physically at the homework spot, visible during work, so progress is something your child can glance at mid-struggle and see moving.

**Price the menu with fast tiers.** A same-day tier (reachable from a single good block), a few-day tier, and one weekly goal gives you the immediate payoff ADHD brains need plus a gentle ladder toward delayed gratification. Weight the hardest behaviors highest — the dreaded subject earns double — so the pricing quietly says *I know which parts are hard for you*. Our  [homework reward chart guide](/guides/homework-reward-chart)  covers the full build — menus, exchange rates, multi-child setups — and every design decision there shifts toward *faster and finer* when ADHD is in the picture.

Expect iteration. A system that pays out too slowly gets ignored; one too rich gets gamed; one with vaguely phrased behaviors (“good attitude”) breeds nightly scoring disputes. Budget two weeks of tuning as part of the design, and plan the fade from the start — the endgame is a child who runs the routine because it is theirs.

</section>

<section>

## Tools: planners, visual trackers, and what to skip

The tool market for ADHD families is enormous, and most of it aims at your hope rather than your child’s wiring. A short list earns a place on the homework table. (For a full comparison of tracking methods — portal, planner, doc, tracker — see our [homework tracking guide](/guides/track-child-homework); here we keep only what suits ADHD wiring.)

**A visual timer** is the first purchase. Time blindness is central; a shrinking disk makes time a visible quantity. Kitchen timers and phone timers work too — the feature that matters is that ending a block is announced by something other than a parent’s voice.

**A paper planner or single whiteboard** offloads working memory: assignments, the evening’s blocks, and tomorrow’s packed-bag checklist live where eyes can find them. For elementary ages, one whiteboard beats a planner — it cannot be lost in a desk. A [weekly grid on the wall](/guides/weekly-homework-schedule-template) works even better: the whole week visible at once offloads working memory. For middle schoolers, a planner checked at the same point in the routine every day builds a habit that transfers.

**A wall chart or visual tracker** — magnet charts, punch cards, printed grids — makes accumulated effort countable at a glance. Visibility is the active ingredient: a balance your child can see growing does motivational work that a number you announce cannot.

**What to skip:** anything promising to *treat* or *train away* ADHD, apps with games layered on the homework itself (the novelty competes with the work), and elaborate systems that require a well-regulated adult to operate nightly. You are the system’s power supply; every extra moving part spends you.

If you would rather not build the tracking by hand, [Homework Tracker’s week view](/) and built-in points give your child a visual of the whole week with same-day point feedback, all managed from  [your parent workspace](/api/auth/google/login?redirectTo=%2Fapp%2Fprogress)  — children get the chart without needing an account of their own.

</section>

<section>

## When to bring in professionals

Home strategies are the right first layer, and this guide is a toolbox, not a clinic. But some signals mean the toolbox is not enough on its own, and noticing them early is a kindness to your child, not an admission of defeat.

Bring in your pediatrician or a licensed mental health professional if homework battles are severe and persistent despite months of consistent structure; if struggles show up across settings (school reports what you see at home, or vice versa); if your child’s anxiety, self-talk, or refusal is escalating; or if you suspect the work itself is too hard in a specific way — a possible learning difficulty that rides along undetected. Only qualified clinicians can evaluate and diagnose ADHD or anything else; a parent’s guide, including this one, cannot and should not.

Diagnosis and treatment decisions — including any questions about medication — belong entirely in that conversation with your pediatrician or a mental health professional. What a professional evaluation adds on the school side is practical: families who work with clinicians and schools can pursue formal accommodations (in the US, a 504 plan or IEP) such as shortened assignments, extended time, or movement breaks — the same principles this guide builds at home, applied where your child spends most of the day. For how that process works from the parent side — requesting homework accommodations, step by step — see our [homework accommodations checklist](/guides/homework-accommodations).

Worth knowing before you go: parent-training programs in behavior management are a recommended first-line strategy for ADHD in young children per the American Academy of Pediatrics — the routine-and-reinforcement work you are already doing is the evidence-based path, and a clinician can help you run it better. CHADD also maintains directories and information for families navigating diagnosis and school support.

A final word on the long view. Executive function skills mature late and unevenly with ADHD — the scaffolding you build now is not forever, it is for now, and the routines, timers, and charts that carry a nine-year-old through fourth grade get replaced by the self-managed versions your child will assemble later. Your job is not to fix the wiring. It is to keep the evenings survivable and the self-image intact while the brain does its slow, non-linear growing.

</section>

<section>

## FAQ

### Is my child with ADHD just being lazy about homework?

No. What looks like laziness is usually a skill gap in executive function — starting tasks, holding instructions in mind, and sensing time. A child who can hyperfocus on a game but cannot start a math sheet is not choosing effort selectively; the game delivers constant feedback and novelty while the worksheet does not. Treat the missing skill as the problem, teach it through structure, and retire the word “lazy” — it diagnoses nothing and poisons the partnership.

### How long should a homework session be for a child with ADHD?

Shorter than you think, with movement between blocks. Many families land on 10 to 20 focused minutes per block for elementary ages with a 5-minute movement break, then reassess. The right length is the one that ends before the meltdown, not after — two good blocks beat one heroic hour that takes three hours to recover from.

### Do reward charts really work for ADHD?

They work better for ADHD than for almost any other group — immediate, visible, frequent feedback suits how ADHD brains respond to consequences — but not automatically. The chart must pay out same-day, price tiny steps rather than grand outcomes, and be faded deliberately once habits hold. A chart that has run for months without changing the underlying routine is decoration, not intervention.

### Should homework struggles mean I get my child evaluated?

If battles are severe, persistent across home and school, and paired with other signs — chronic forgetfulness, impulsive behavior, inability to finish time-bound tasks — a conversation with your pediatrician or a licensed mental health professional is a reasonable next step. Only a qualified clinician can evaluate and diagnose ADHD. Evaluation is information, not verdict: it opens the door to school accommodations and better-matched strategies.

### What homework accommodations help a child with ADHD?

The ones families ask for most: shortened or chunked assignments, extended time, a reduced-distraction setting for tests, movement breaks, and teacher check-ins that catch missing work before it snowballs. In the US, formal versions of these live in a [504 plan or IEP](/guides/homework-accommodations), and parents can request an evaluation in writing without waiting for a diagnosis conversation to finish. The step-by-step parent process — what to ask for, in what order, and what the school needs from you — is in our homework accommodations guide.

### What if none of these strategies work for my child?

Some children burn through every chart and timer on this list — a normal outcome, not a parenting failure. It usually means the bottleneck is elsewhere: an unrecognized learning difficulty, anxiety, poor sleep, or a plan too ambitious to survive a real Tuesday. Strip back to one small habit, check whether the work itself is too hard, and bring in your pediatrician or a mental health professional if the pattern persists.

</section>`,
  },
];

const COMMITTED_SLUGS = new Set(AFFECTED_GUIDE_DATA.map((g) => g.slug));

/**
 * A registry entry is safe to serve when its body and faq are intact.
 * Anything less for the five guarded slugs is replaced by the committed
 * canonical entry, so a stale or truncated registry can never take those
 * pages down again. (Defense in depth only — the December 500s turned out
 * to be a render-path failure, not missing data; see the header comment
 * and docs/shipsite/changes/guides-500-runtime-root-cause.md.)
 */
function registryEntryUsable(g: GeneratedGuide): boolean {
  return typeof g.body === 'string' && g.body.trim().length >= 500 && Array.isArray(g.faq);
}

const MERGED_DATA: GeneratedGuide[] = [
  ...GUIDES_DATA.map((g) => {
    if (!COMMITTED_SLUGS.has(g.slug) || registryEntryUsable(g)) return g;
    return AFFECTED_GUIDE_DATA.find((c) => c.slug === g.slug) ?? g;
  }),
  ...AFFECTED_GUIDE_DATA.filter((g) => !GUIDES_DATA.some((r) => r.slug === g.slug)),
]
  // Sort exactly like scripts/build-guides-registry.mjs so GUIDES keeps the
  // registry's order (and the stable first-7 invariant in guides.test.ts)
  // whether the registry was fresh or stale.
  .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

export const GUIDES: Guide[] = MERGED_DATA.map(({ body: _body, ...meta }) => meta);

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/** MDX body source for a guide (frontmatter stripped). */
export function guideBody(slug: string): string {
  const guide = MERGED_DATA.find((g) => g.slug === slug);
  if (!guide) throw new Error(`guide not found: ${slug}`);
  return guide.body;
}
