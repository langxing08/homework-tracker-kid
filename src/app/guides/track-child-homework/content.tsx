/**
 * Guide: track-child-homework (cluster: tracking)
 * Body only — rendered as children of <GuideArticle> in guide-template.tsx.
 * FAQS is exported so the page can feed articleJsonLd for FAQPage schema.
 */
import Link from 'next/link';


export const FAQS: [string, string][] = [
  [
    'How do I keep track of my child\u2019s homework without nagging every day?',
    'Use one shared system your child updates, not a list you maintain in your head. Combine a single tracking method (portal, planner, shared doc, or tracker) with a 10-minute Sunday review and a short daily check-in where your child reports status first. You stay informed from the system, not from interrogating, which removes most of the nagging.',
  ],
  [
    'Should I email the teacher about missing assignments?',
    'Yes, but after you check the facts. Confirm with your child and the portal first, then email the teacher asking a specific, neutral question \u2014 for example, whether an assignment was turned in or whether the portal gradebook is behind. Teachers respond much better to \u201chelp me understand\u201d than to a complaint, and most portals lag by a few days anyway.',
  ],
  [
    'How do I track homework for multiple kids without losing my mind?',
    'Give each child their own planner, doc tab, or tracker profile so nobody shares a list, then do one combined Sunday review per kid (about 10 minutes each) instead of constant check-ins. Color-code by child if you use a paper or shared-doc system. The goal is parallel systems, not one giant blended list that nobody owns.',
  ],
  [
    'My child says the homework is done but the portal says missing. What now?',
    'Treat it as a data conflict, not a lie. Portals often lag, assignments get logged under odd categories, and teachers batch-update grades. Ask your child to show you the finished work, send a quick clarifying email to the teacher if needed, and note the pattern. If it happens weekly, the issue is usually the process, not the kid.',
  ],
  [
    'What if my child won\u2019t use a planner or tracker at all?',
    'Pick the lightest system that matches how they already work, and hand them ownership of one small piece first \u2014 checking off completed items, for example. Kids reject systems that feel like parental surveillance. If a paper planner dies after two weeks, try a shared doc or a dedicated tracker where the child is the one updating it and earning the checkmarks.',
  ],
];

export function GuideContent() {
  return (
    <>
      <p>
        Use one shared system &mdash; a school portal, paper planner, shared doc, or dedicated tracker &mdash; that your child helps update, then check it on a schedule instead of asking daily. Add a 10-minute Sunday review and a short nightly check-in, and you stay informed from the system instead of interrogating. (If the review itself is new to your family, our <a href="/guides/after-school-homework-routine">after-school routine guide</a> shows how to anchor it; and if you want checking things off to feel worth doing, the <a href="/guides/homework-reward-chart">reward chart guide</a> covers the incentive side.) This guide compares the four methods, walks through the weekly review, and shows how to hand off responsibility without losing visibility.
      </p>

      <h2>Why parents lose track of homework (and why it&rsquo;s not your fault)</h2>
      <p>
        Homework tracking falls apart for boring, structural reasons. Assignments live in three or four places at once: half in the school portal, half in your kid&rsquo;s backpack, and the important details in whatever the teacher said out loud at 2:45 on a Tuesday. No human being can hold that in their head.
      </p>
      <p>
        Add in the rhythm of family life &mdash; both parents working, activities on three weeknights, a second kid with a completely different set of assignments &mdash; and &ldquo;did you finish your reading log?&rdquo; becomes the only tracking system left. It&rsquo;s a bad one. It&rsquo;s reactive, it happens after dinner when everyone is tired, and it puts you in the role of detective.
      </p>
      <p>
        There&rsquo;s also a developmental reality: kids aged 5 to 12 are still building what psychologists call <strong>executive function</strong> &mdash; the brain&rsquo;s planning, working memory, and self-monitoring machinery. Those skills mature gradually through childhood and well into the teen years. Expecting an eight-year-old to independently remember, sequence, and complete five assignments a week is like expecting them to reach the top shelf. They need a system, and scaffolding, not more reminders. (If the daily battle is less about remembering and more about sitting down and sustaining focus, our <a href="/guides/adhd-homework-guide">ADHD homework strategies</a> guide covers routines and charts built for that wiring.)
      </p>
      <p>
        So if you&rsquo;ve been the homework police this year, that&rsquo;s not a character flaw. It&rsquo;s what happens when there&rsquo;s no system and someone has to bridge the gap. The fix isn&rsquo;t trying harder &mdash; it&rsquo;s moving the tracking out of your head and into something both of you can see.
      </p>

      <h2>The 4 tracking methods compared: school portal, paper planner, shared doc, dedicated tracker</h2>
      <p>
        Most families end up using one of four methods, sometimes two at once. None of them is universally best &mdash; the right pick depends on your kid&rsquo;s age, how your school communicates, and how much structure you want to maintain. Here&rsquo;s the honest comparison:
      </p>
      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>Best for</th>
            <th>Strengths</th>
            <th>Weaknesses</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>School portal</strong> (PowerSchool, Infinite Campus, etc.)</td>
            <td>Knowing what&rsquo;s officially assigned and graded</td>
            <td>Comes from the source; shows grades and due dates; no setup</td>
            <td>Often lags days behind; shows teacher&rsquo;s view, not tonight&rsquo;s plan; kid never looks at it</td>
          </tr>
          <tr>
            <td><strong>Paper planner</strong></td>
            <td>Kids who write things down at school; tactile learners</td>
            <td>Cheapest; builds a real life skill; works with no screens</td>
            <td>Lives in the backpack; gets lost; you can&rsquo;t see it without asking</td>
          </tr>
          <tr>
            <td><strong>Shared doc</strong> (Google Docs / Notes)</td>
            <td>Tech-comfortable families with one or two kids</td>
            <td>Free; both of you can see and edit it; flexible format</td>
            <td>Gets messy fast; no structure for points or habits; easy to ignore once the novelty wears off</td>
          </tr>
          <tr>
            <td><strong>Dedicated tracker</strong> (app or web tool)</td>
            <td>Families who want assignments, progress, and rewards in one place</td>
            <td>Purpose-built for the job; kid checks things off themselves; progress is visible at a glance</td>
            <td>Another tool to learn; usually a subscription; requires kid buy-in</td>
          </tr>
        </tbody>
      </table>
      <p>
        A few patterns worth noticing. The portal tells you what <em>should</em> be happening, but it&rsquo;s a record, not a plan &mdash; and kids almost never check it themselves. The planner is where assignments get <em>captured</em>, which matters, but it&rsquo;s invisible to you. The shared doc and the dedicated tracker are the only two methods where parent and child look at the same list at the same time, which is why they tend to reduce nagging the most.
      </p>
      <p>
        Plenty of families run a hybrid: the planner for capture at school, and one shared system for the week&rsquo;s plan at home. That&rsquo;s fine. The failure mode isn&rsquo;t mixing methods &mdash; it&rsquo;s having no method, or having three that nobody agreed on.
      </p>

      <h2>The Sunday 10-minute weekly review that changes everything</h2>
      <p>
        Whatever method you pick, it only works if you look at it on a schedule. The single highest-leverage habit we know of is a standing 10-minute review every Sunday &mdash; same time, same place, ideally with a snack. Ten minutes. Not a family meeting. Not a negotiation.
      </p>
      <p>Here&rsquo;s the script:</p>
      <ul>
        <li><strong>Minutes 1&ndash;3 &mdash; look back.</strong> Open the portal or tracker together and check last week: what got done, what slipped, what&rsquo;s still marked missing. Ask &ldquo;what happened there?&rdquo; with genuine curiosity, not a verdict. Most of the time there&rsquo;s a boring answer.</li>
        <li><strong>Minutes 4&ndash;7 &mdash; look ahead.</strong> Walk through the coming week: tests, projects, reading logs, the Tuesday soccer practice that eats the homework window. Write down what&rsquo;s due when, in whatever system you use.</li>
        <li><strong>Minutes 8&ndash;10 &mdash; pick the hard thing.</strong> Agree on which assignment is the week&rsquo;s heavyweight &mdash; the book report, the studying for the math test &mdash; and when it gets a slot. Big assignments fail because they never get a calendar slot, not because the kid is lazy. (Our free <a href="/guides/weekly-homework-schedule-template">weekly homework schedule template</a> gives those calendar slots a ready-made grid.)</li>
      </ul>
      <p>
        Two rules make this work. First, the kid drives the screen or the paper &mdash; you ask, they show. Second, nothing new gets assigned in the review. It&rsquo;s observation and planning, not a lecture slot. The moment it becomes a punishment, attendance drops to zero.
      </p>
      <p>
        Why Sunday? Because Monday morning is too late to discover the science project, and Friday afternoon nobody cares. Sunday evening is when the week is still shapable &mdash; and a week that starts with a plan dramatically cuts the nightly &ldquo;what do you have due?&rdquo; conversation, because you already know.
      </p>

      <h2>How to hand off responsibility without losing visibility</h2>
      <p>
        Here&rsquo;s the tension: you want your kid to eventually manage their own homework, but if you fully step back in third grade, the missing-assignment emails start arriving. The answer isn&rsquo;t all-or-nothing. It&rsquo;s a gradual transfer, where you trade control for visibility at each step.
      </p>
      <p>
        Self-determination theory &mdash; one of the most widely cited frameworks in motivation research &mdash; says people (including kids) engage more when they feel <strong>autonomy</strong>, <strong>competence</strong>, and <strong>relatedness</strong>. Nagging attacks all three. A system the kid runs themselves, that you can still see, supports all three. That&rsquo;s the design principle: the child owns the doing; you keep the view. (The full framework &mdash; and how to use it without rewards at all &mdash; is in our guide to <a href="/guides/how-to-motivate-child-homework">motivating kids to do homework without the nightly battle</a>.)
      </p>
      <p>A practical progression by age:</p>
      <ul>
        <li><strong>Ages 5&ndash;7 (K&ndash;2):</strong> you own the list, they own the checking-off. They physically mark things done &mdash; sticker, checkbox, whatever. Completion is celebrated; the plan is yours.</li>
        <li><strong>Ages 8&ndash;9 (3rd&ndash;4th):</strong> they own capture &mdash; writing assignments down or entering them &mdash; with a parent check at the Sunday review. You spot-check the portal weekly, not nightly.</li>
        <li><strong>Ages 10&ndash;12 (5th&ndash;6th):</strong> they own the whole loop: capture, plan, do, confirm. Your role shrinks to the weekly review plus a glance at the portal when something looks off. This is middle-school rehearsal.</li>
      </ul>
      <p>
        The handoff is where a lot of parents flinch, because stepping back means tolerating the occasional missed worksheet. Let small failures happen while the stakes are small. A zero on a third-grade spelling page is cheap tuition; the same lesson in ninth grade is expensive. Your safety net isn&rsquo;t reminding &mdash; it&rsquo;s the weekly review, where problems surface within seven days instead of at report-card time.
      </p>
      <p>
        One more move that helps: swap the nightly interrogation for a <strong>daily check-in</strong> that takes under a minute. Not &ldquo;did you do your homework?&rdquo; (a yes/no that invites a fib) but &ldquo;walk me through tonight&rsquo;s list.&rdquo; The kid reports; you listen; you only dig in if the story and the system disagree.
      </p>

      <h2>What to do when the school portal and reality don&rsquo;t match</h2>
      <p>
        Every parent eventually lives this one: the portal says three missing assignments, your kid swears they turned them in, and you&rsquo;re standing in the kitchen trying to figure out who&rsquo;s wrong. Slow down. Portals are administrative records, updated by busy humans, and they lag.
      </p>
      <p>Run the mismatch through four steps:</p>
      <ul>
        <li><strong>1. Get the physical evidence.</strong> Have your kid show you the finished work &mdash; the backpack, the folder, the submitted file. If it exists, you&rsquo;re 90% done.</li>
        <li><strong>2. Check the fine print.</strong> Portals log odd things: assignments marked missing before they&rsquo;re graded, work filed under a different category, resubmissions that show as new entries. What looks like a zero is often just an ungraded submission.</li>
        <li><strong>3. Email the teacher &mdash; neutrally.</strong> Something like: &ldquo;The portal shows X as missing; my child says it was turned in Tuesday. Could you help us figure out what happened?&rdquo; You&rsquo;re asking for help understanding, not accusing anyone of anything. Teachers respond well to this and poorly to blame.</li>
        <li><strong>4. Log the pattern.</strong> If the portal is reliably a week behind, stop treating it as a nightly source of truth and check it weekly instead. If it&rsquo;s reliably accurate, treat it as the source of record and teach your kid to check it themselves.</li>
      </ul>
      <p>
        One caution: don&rsquo;t build a nightly habit of portal-checking your kid&rsquo;s grades. It turns you into a surveillance operation and turns every entry into a confrontation. The portal is for your weekly review and for investigating specific concerns &mdash; not a feed to refresh at 9 p.m.
      </p>
      <p>
        And when the mismatch reveals the work genuinely wasn&rsquo;t done? That&rsquo;s a system problem before it&rsquo;s a character problem. Go back to capture: how was this assignment supposed to get from the teacher&rsquo;s whiteboard into your kid&rsquo;s plan? Fix the pipe, not just the leak.
      </p>

      <h2>FAQ: teachers, multiple kids, missing assignments</h2>
      <h3>Should I email the teacher about missing assignments?</h3>
      <p>
        Yes &mdash; after you&rsquo;ve checked the facts with your child and the portal. Then send one specific, neutral question rather than a complaint. &ldquo;Can you help me understand whether the essay was received?&rdquo; gets answered; &ldquo;why does the portal always say missing?&rdquo; gets filed for later. Save emails for real discrepancies, not every ungraded entry, and your emails will get taken seriously when they matter.
      </p>
      <h3>How do I track homework for multiple kids?</h3>
      <p>
        Separate systems, shared ritual. Each kid gets their own planner page, doc tab, or tracker profile &mdash; never one blended family list, because nobody owns a shared list. Run the Sunday review per kid (about 10 minutes each; siblings can be doing something else). If you&rsquo;re paper-based, color-code by child. The weekly cadence is what keeps two or three tracking systems from becoming two or three full-time jobs.
      </p>
      <h3>The portal says missing but my kid says done. Now what?</h3>
      <p>
        Evidence first: have them show you the work. If it exists and the portal still disagrees after a few days, email the teacher with the specifics (assignment, date, what your child submitted). If the work doesn&rsquo;t exist, skip the trial &mdash; go straight to fixing the capture step so assignments reliably make it into your kid&rsquo;s plan. And if this mismatch happens every single week, the likeliest culprit is portal lag or a category quirk, not your kid.
      </p>
      <h3>How often should I actually check the portal?</h3>
      <p>
        Once a week, during the Sunday review, plus whenever something specific worries you. That&rsquo;s it. Checking grades nightly turns the portal into a surveillance tool, magnifies meaningless day-to-day lag into drama, and hands your anxiety to your kid. Weekly is enough to catch real problems while they&rsquo;re still small.
      </p>
      <h3>What if my kid refuses to use any tracking system?</h3>
      <p>
        Resistance usually means the system feels like it&rsquo;s for you, not for them &mdash; a way to catch them slipping. Two fixes: hand them a piece of ownership (they do the checking-off, or they pick the format), and make sure completing things has some payoff they can feel, even if it&rsquo;s just the satisfaction of a full row of checkmarks. Start embarrassingly small &mdash; tracking one subject for one week &mdash; and expand from there.
      </p>

      <h2>When you&rsquo;re ready to digitize the tracker</h2>
      <p>
        Everything in this guide works on paper. But if you chose the dedicated-tracker route &mdash; or your shared doc has sprawled into something nobody opens &mdash; a purpose-built tool tidies the whole pipeline into one place.
      </p>
      <p>
        That&rsquo;s exactly why we built <Link href="/">Homework Tracker</Link>. You set the week&rsquo;s assignments and tasks from your phone or laptop, then look at a <strong>week-view</strong> that shows what&rsquo;s done and what&rsquo;s still open &mdash; the visibility half of the handoff. Your child gets their own simple, controlled space (an iPad browser works great) where <strong>they</strong> check things off, earning points toward rewards you define. They own the doing; you keep the view. Plans run $9.90/month for Basic or $19.90/month for Plus, and the 7-day free trial doesn&rsquo;t auto-charge &mdash; if it&rsquo;s not making your evenings calmer, it costs you nothing to find out.
      </p>
      <p>
        <a href="/api/auth/google/login?redirectTo=%2Fapp%2Fprogress">Start your free trial &rarr;</a>
      </p>
      <p>
        However you track &mdash; portal, planner, doc, or app &mdash; the formula from this guide is the same: one shared system, a Sunday review, and responsibility that shifts to your kid a step at a time.
      </p>
    </>
  );
}
