/**
 * Body content for /guides/adhd-homework-guide.
 * The H1, header, and related-guides footer are rendered by GuideArticle
 * (see ../guide-template.tsx). This component supplies the article body.
 * FAQS is consumed by page.tsx for the FAQPage JSON-LD schema.
 */
import Link from 'next/link';

export const FAQS: [string, string][] = [
  [
    "Is my child with ADHD just being lazy about homework?",
    "No. What looks like laziness is usually a skill gap in executive function — starting tasks, holding instructions in mind, and sensing time. A child who can hyperfocus on a video game but cannot start a math sheet is not choosing effort selectively; the game delivers constant feedback and novelty while the worksheet does not. Treat the missing skill as the problem, teach it through structure and routine, and save the word “lazy” for never — it does not diagnose anything and it poisons the partnership you need.",
  ],
  [
    "How long should a homework session be for a child with ADHD?",
    "Shorter than you think, with movement between blocks. A working range many families land on is 10 to 20 minutes of focused work per block for elementary ages, with a 5-minute movement break, then another block — and stopping to reassess if the session has dissolved into tears. Watch your child rather than the clock: the right length is the one that ends before the meltdown, not after. Two good blocks beat one heroic hour that takes everyone three hours to recover from.",
  ],
  [
    "Do reward charts really work for ADHD, or do they become a crutch?",
    "They work better for ADHD than for almost any other group — immediate, visible, frequent feedback suits how ADHD brains respond to consequences — but they are not automatic. The chart must pay out fast (same day, not end of week), price tiny steps rather than grand outcomes, and be faded deliberately once habits hold. If a chart has run for months with no change in the underlying routine, it is decoration, not intervention.",
  ],
  [
    "Should homework struggles mean I get my child evaluated for ADHD?",
    "If homework battles are severe, persistent across settings (home and school both), and paired with other signs — chronic forgetfulness, inability to finish time-bound tasks, impulsive behavior — a conversation with your pediatrician or a licensed mental health professional is a reasonable next step, and earlier is easier than later. Only a qualified clinician can evaluate and diagnose ADHD; a parent guide cannot. Evaluation is information, not a verdict — it opens the door to school accommodations and better-matched strategies.",
  ],
  [
    "What if none of these strategies work for my child?",
    "Some children burn through every chart and timer on this list — that is a normal outcome, not a parenting failure, and it usually means the bottleneck is elsewhere: an unrecognized learning difficulty, anxiety, sleep problems, or a plan that was too ambitious to survive a real Tuesday. Strip the system back to one small habit, check whether the work itself is too hard, and bring in your pediatrician or a mental health professional if the pattern persists. Strategy toolbox, not therapy — and the toolbox gets refilled by clinicians when the home tools run out.",
  ],
];

export function GuideContent() {
  return (
    <>
      <p>
        Homework is harder for children with ADHD because the assignment is
        only half the job &mdash; the other half is executive function
        skills (starting tasks, holding instructions in mind, sensing time)
        that ADHD directly affects. What works is externalizing those
        skills: a fixed routine, short timed work blocks, immediate small
        rewards, and charts that give feedback in minutes rather than days.
        None of it is a treatment and none of it works for every child
        &mdash; but assembled patiently, this toolbox changes the tone of
        most evenings.
      </p>
      <p>
        This guide walks through why ADHD makes homework such a flashpoint,
        then builds the practical layers on top: routine, timers, body
        doubling, reward design, chart design, tools worth buying, and the
        point at which you hand part of the job to professionals. Throughout,
        one framing rule: your child is not lazy, and this is not a discipline
        problem. It is a skills problem, and skills can be scaffolded.
      </p>

      <section>
        <h2>Why homework is harder with ADHD</h2>
        <p>
          A homework session makes demands that are almost perfectly wrong for
          an ADHD brain. It is long-delayed in its payoff, self-directed,
          boring by design, and dependent on quietly holding a plan in mind
          while resisting everything more interesting within arm&rsquo;s
          reach. A child who behaves beautifully in a structured classroom
          can fall apart at the kitchen table &mdash; not because the table
          is harder, but because it is <em>less structured</em>, and
          structure is what was doing the heavy lifting.
        </p>
        <p>
          The clinical term for the skills in question is{" "}
          <strong>executive function</strong> &mdash; the brain&rsquo;s
          management layer. Organizations like CHADD (Children and Adults with
          Attention-Deficit/Hyperactivity Disorder) and the CDC both describe
          ADHD as a developmental condition whose core features include
          inattention, impulsivity, and, in practice, weaker executive
          functioning. You do not need the clinical literature to see it. You
          need only three plain-English translations.
        </p>
        <p>
          <strong>Working memory</strong> is the mental notepad that holds
          instructions while you act on them. A child with a shaky notepad
          hears &ldquo;do the odd problems, then write your spelling words
          twice&rdquo; and, ninety seconds later, is staring at the page
          wondering what came after &ldquo;odd.&rdquo; The assignment was not
          refused &mdash; it evaporated.
        </p>
        <p>
          <strong>Time perception</strong> &mdash; what parents call{" "}
          &ldquo;time blindness&rdquo; &mdash; is the inability to feel time
          passing or to size up how long a task will take. &ldquo;You have
          thirty minutes left&rdquo; lands like &ldquo;you have some abstract
          quantity left.&rdquo; This is why the backpack gets packed at 7:58
          a.m. in a panic: the evening genuinely felt infinite at 6 p.m.
        </p>
        <p>
          <strong>Task initiation</strong> is the ability to begin something
          uninteresting. Not the willingness &mdash; the ability. Parents of
          children with ADHD describe the same maddening pattern: the child
          wants to be done, knows the work takes ten minutes, and still cannot
          generate the first move toward it. That gap between wanting and
          starting is neurological, not moral, and no lecture has ever closed
          it.
        </p>
        <p>
          Add emotional regulation to the pile &mdash; frustration that
          spikes fast over a mistake &mdash; and you get the nightly ritual
          many readers will recognize: avoidance, tears, homework back in the
          bag unfinished. The American Academy of Pediatrics recommends
          behavioral treatment strategies &mdash; structure, routines,
          positive reinforcement, and parent training in these techniques
          &mdash; as frontline tools for managing ADHD in children. That is
          what this guide is a sampler of.
        </p>
        <p>
          One more reframe before the practical sections, because everything
          downstream depends on it: <strong>a missing skill is not a bad
          attitude</strong>. You would not call a child lazy for being unable
          to reach a shelf. The shelf here is invisible, which makes it easier
          to mistake for defiance &mdash; but the response to a short shelf is
          a step stool, not a lecture. Everything below is a step stool.
        </p>
      </section>

      <section>
        <h2>The routine: structure, timers, and body doubling</h2>
        <p>
          Executive function is internal, and you cannot install it by asking.
          What you can do is <strong>externalize</strong> it &mdash; move the
          plan out of your child&rsquo;s head and into the environment, the
          same way glasses externalize focusing. A routine is the frame
          everything else hangs on, and for ADHD families it earns its keep
          through one property: <em>sameness</em>. The same time, the same
          place, the same sequence, every school day, until starting requires
          no decision at all.
        </p>
        <p>
          Anchor the routine to something that already happens &mdash; a
          snack, a timer going off &mdash; rather than to a clock time alone.
          &ldquo;After snack, backpack opens at the desk&rdquo; beats
          &ldquo;homework at 4:00&rdquo; for a child who cannot feel four
          o&rsquo;clock. Build in a movement break between school and work;
          expecting a child who has sat still for six hours to sit still for a
          seventh, immediately, is fighting biology. If you are building this
          scaffold from zero, our{" "}
          <a href="/guides/after-school-homework-routine">
            after-school homework routine guide
          </a>{" "}
          walks through the full sequence, including the decompression window
          and the reset ritual.
        </p>
        <p>
          <strong>Timers are the single highest-leverage tool</strong> in the
          ADHD homework kit, because they convert abstract time into something
          a child can see and hear. A visual timer &mdash; the kind with a
          shrinking colored disk &mdash; is even better: it makes &ldquo;how
          much is left&rdquo; a question the eyes can answer. Work in short
          blocks with breaks (the popular recipe of focused work plus short
          breaks was built on exactly this logic), and let the timer &mdash;
          not your voice &mdash; announce the end of the block. A child who
          would argue with you for ten minutes will shrug at a kitchen timer.
        </p>
        <p>
          <strong>Body doubling</strong> is the practice of simply being
          present while your child works &mdash; doing your own paperwork,
          reading, cooking nearby &mdash; without hovering or correcting. Many
          people with ADHD find that another calm body in the room supplies
          the activation energy that internal willpower cannot. It is one of
          the most commonly recommended informal strategies in ADHD
          communities precisely because it is free, and it doubles as
          connection: you are with them, not over them.
        </p>
        <p>
          Honest caveat, because it matters: routines take weeks of
          consistency to stick, and they collapse during illness, travel, and
          chaotic weeks &mdash; expect it and restart without ceremony. Some
          children fight structure itself at first, harder than they ever
          fought the homework. If three honest weeks of one routine produces
          only warfare, the routine is wrong-sized or something else is going
          on, and both of those have answers later in this guide.
        </p>
      </section>

      <section>
        <h2>Why immediate rewards matter more for ADHD brains</h2>
        <p>
          Here is the operational difference between an ADHD brain and a
          neurotypical one, in one sentence: consequences that arrive later
          have less pull, and consequences that arrive <em>now</em> have
          proportionally more. Researchers who study ADHD sometimes describe
          this as a bias toward immediate over delayed reward, and it
          explains why &ldquo;a good report card in nine weeks&rdquo;
          motivates an ADHD child about as effectively as a promise of
          retirement savings motivates a seven-year-old. The payoff is real,
          but it is invisible from where your child stands.
        </p>
        <p>
          This is why traditional parenting logic misfires. &ldquo;Work now,
          benefit later&rdquo; is precisely the trade an ADHD brain is built
          to decline. The fix is not to wish the wiring were different but to{" "}
          <strong>shorten the distance between effort and payoff</strong>:
          points earned the moment a block is finished, a small privilege that
          same evening, progress on a chart your child can watch move today.
          You are not bribing &mdash; you are moving the finish line to where
          your child can actually see it. (For the bigger picture &mdash;
          autonomy, competence, and why pressure backfires &mdash; our guide
          to{" "}
          <a href="/guides/how-to-motivate-child-homework">motivating kids to do homework</a>{" "}
          goes deeper.)
        </p>
        <p>
          The behavioral science here is deep. Token economies &mdash; systems
          where effort earns points exchangeable for rewards &mdash; became a
          standard component of behavioral interventions for ADHD in
          classrooms and clinics precisely because immediate, concrete
          feedback suits how affected children respond to consequences. Our{" "}
          <a href="/guides/token-economy-for-kids">
            guide to token economies for kids
          </a>{" "}
          covers the research lineage and the honest limits (including the
          intrinsic-motivation caveats) in full depth; the short version is
          that for ADHD households, faster and smaller beats bigger and
          later.
        </p>
        <p>
          Two design rules follow. First,{" "}
          <strong>pay for process, not outcomes</strong>: starting on time,
          working the block, packing the bag &mdash; all controllable tonight
          &mdash; rather than grades, which your child only partly controls.
          Second, <strong>keep the first payout within hours</strong>. A
          system where Saturday&rsquo;s prize depends on five good days is a
          system with five chances to fail before the first reward; a system
          with a small same-day payoff plus a weekly bonus has five small
          wins built in.
        </p>
        <p>
          And the counterexample, stated plainly: rewards are not a cure, and
          a subset of children greet every chart with indifference or treat
          the negotiation as a new sport. Rewards amplify good structure;
          they do not replace it, and they cannot pay a child past a skill
          they genuinely lack or work that is genuinely too hard. If the
          reward layer is not moving the needle after a real trial, the
          problem is usually one layer down.
        </p>
      </section>

      <section>
        <h2>Building an ADHD-friendly chart: smaller steps, faster feedback</h2>
        <p>
          A standard reward chart fails a child with ADHD in two predictable
          ways: the steps are too big (&ldquo;do all homework&rdquo; is a
          dozen hidden tasks wearing a trench coat) and the feedback is too
          slow (a sticker at bedtime for a day that started sixteen hours
          ago). The ADHD-friendly version inverts both.
        </p>
        <p>
          <strong>Break tasks down until each step is one action.</strong>{" "}
          Not &ldquo;do the reading worksheet&rdquo; but: worksheet out of
          folder, name on it, read the directions aloud, do problems 1&ndash;3,
          break, problems 4&ndash;6. This granularity feels absurd to adults,
          and it is exactly right for a child whose task-initiation machinery
          needs a small enough first move to clear the activation threshold.
          The blank page is the enemy; the tiny first step is the door.
        </p>
        <p>
          <strong>Make feedback immediate and let your child deliver
          it.</strong> The checkmark goes on the chart the moment the block
          ends &mdash; your child marks it, you confirm it. Ownership matters:
          a chart your child fills in is a scoreboard; a chart you fill in is
          another adult keeping tabs. Keep the chart physically at the
          homework spot, visible during work, so progress is something your
          child can glance at mid-struggle and see moving.
        </p>
        <p>
          <strong>Price the menu with fast tiers.</strong> A same-day tier
          (reachable from a single good block), a few-day tier, and one
          weekly goal gives you the immediate payoff ADHD brains need plus a
          gentle ladder toward delayed gratification. Weight the hardest
          behaviors highest &mdash; the dreaded subject earns double &mdash;
          so the pricing quietly says{" "}
          <em>I know which parts are hard for you</em>. Our{" "}
          <a href="/guides/homework-reward-chart">
            homework reward chart guide
          </a>{" "}
          covers the full build &mdash; menus, exchange rates, multi-child
          setups &mdash; and every design decision there shifts toward{" "}
          <em>faster and finer</em> when ADHD is in the picture.
        </p>
        <p>
          Expect iteration. A system that pays out too slowly gets ignored;
          one too rich gets gamed; one with vaguely phrased behaviors
          (&ldquo;good attitude&rdquo;) breeds nightly scoring disputes.
          Budget two weeks of tuning as part of the design, and plan the fade
          from the start &mdash; the endgame is a child who runs the routine
          because it is theirs.
        </p>
      </section>

      <section>
        <h2>Tools: planners, visual trackers, and what to skip</h2>
        <p>
          The tool market for ADHD families is enormous, and most of it
          aims at your hope rather than your child&rsquo;s wiring. A short
          list earns a place on the homework table. (For a full comparison of
          tracking methods &mdash; portal, planner, doc, tracker &mdash; see our{" "}
          <a href="/guides/track-child-homework">homework tracking guide</a>;
          here we keep only what suits ADHD wiring.)
        </p>
        <p>
          <strong>A visual timer</strong> is the first purchase. Time
          blindness is central; a shrinking disk makes time a visible
          quantity. Kitchen timers and phone timers work too &mdash; the
          feature that matters is that ending a block is announced by
          something other than a parent&rsquo;s voice.
        </p>
        <p>
          <strong>A paper planner or single whiteboard</strong> offloads
          working memory: assignments, the evening&rsquo;s blocks, and
          tomorrow&rsquo;s packed-bag checklist live where eyes can find
          them. For elementary ages, one whiteboard beats a planner &mdash;
          it cannot be lost in a desk. A{" "}
          <a href="/guides/weekly-homework-schedule-template">weekly grid on the wall</a>{" "}
          works even better: the whole week visible at once offloads working
          memory. For middle schoolers, a planner
          checked at the same point in the routine every day builds a habit
          that transfers.
        </p>
        <p>
          <strong>A wall chart or visual tracker</strong> &mdash; magnet
          charts, punch cards, printed grids &mdash; makes accumulated effort
          countable at a glance. Visibility is the active ingredient: a
          balance your child can see growing does motivational work that a
          number you announce cannot.
        </p>
        <p>
          <strong>What to skip:</strong> anything promising to{" "}
          <em>treat</em> or <em>train away</em> ADHD, apps with games layered
          on the homework itself (the novelty competes with the work), and
          elaborate systems that require a well-regulated adult to operate
          nightly. You are the system&rsquo;s power supply; every extra
          moving part spends you.
        </p>
        <p>
          If you would rather not build the tracking by hand,{" "}
          <Link href="/">Homework Tracker&rsquo;s week view</Link> and built-in points give your child a
          visual of the whole week with same-day point feedback, all managed from{" "}
          <a href="/api/auth/google/login?redirectTo=%2Fapp%2Fprogress">
            your parent workspace
          </a>{" "}
          &mdash; children get the chart without needing an account of their
          own.
        </p>
      </section>

      <section>
        <h2>When to bring in professionals</h2>
        <p>
          Home strategies are the right first layer, and this guide is a
          toolbox, not a clinic. But some signals mean the toolbox is not
          enough on its own, and noticing them early is a kindness to your
          child, not an admission of defeat.
        </p>
        <p>
          Bring in your pediatrician or a licensed mental health professional
          if homework battles are severe and persistent despite months of
          consistent structure; if struggles show up across settings (school
          reports what you see at home, or vice versa); if your child&rsquo;s
          anxiety, self-talk, or refusal is escalating; or if you suspect the
          work itself is too hard in a specific way &mdash; a possible
          learning difficulty that rides along undetected. Only qualified
          clinicians can evaluate and diagnose ADHD or anything else; a
          parent&rsquo;s guide, including this one, cannot and should not.
        </p>
        <p>
          Diagnosis and treatment decisions &mdash; including any questions
          about medication &mdash; belong entirely in that conversation with
          your pediatrician or a mental health professional. What a
          professional evaluation adds on the school side is practical:
          families who work with clinicians and schools can pursue formal
          accommodations (in the US, a 504 plan or IEP) such as shortened
          assignments, extended time, or movement breaks &mdash; the same
          principles this guide builds at home, applied where your child
          spends most of the day.
        </p>
        <p>
          Worth knowing before you go: parent-training programs in behavior
          management are a recommended first-line strategy for ADHD in young
          children per the American Academy of Pediatrics &mdash; the
          routine-and-reinforcement work you are already doing is the
          evidence-based path, and a clinician can help you run it better.
          CHADD also maintains directories and information for families
          navigating diagnosis and school support.
        </p>
        <p>
          A final word on the long view. Executive function skills mature
          late and unevenly with ADHD &mdash; the scaffolding you build now
          is not forever, it is for now, and the routines, timers, and charts
          that carry a nine-year-old through fourth grade get replaced by
          the self-managed versions your child will assemble later. Your job
          is not to fix the wiring. It is to keep the evenings survivable
          and the self-image intact while the brain does its slow,
          non-linear growing.
        </p>
      </section>

      <section>
        <h2>FAQ</h2>
        <h3>Is my child with ADHD just being lazy about homework?</h3>
        <p>
          No. What looks like laziness is usually a skill gap in executive
          function &mdash; starting tasks, holding instructions in mind, and
          sensing time. A child who can hyperfocus on a game but cannot start
          a math sheet is not choosing effort selectively; the game delivers
          constant feedback and novelty while the worksheet does not. Treat
          the missing skill as the problem, teach it through structure, and
          retire the word &ldquo;lazy&rdquo; &mdash; it diagnoses nothing and
          poisons the partnership.
        </p>
        <h3>How long should a homework session be for a child with ADHD?</h3>
        <p>
          Shorter than you think, with movement between blocks. Many families
          land on 10 to 20 focused minutes per block for elementary ages with
          a 5-minute movement break, then reassess. The right length is the
          one that ends before the meltdown, not after &mdash; two good
          blocks beat one heroic hour that takes three hours to recover
          from.
        </p>
        <h3>Do reward charts really work for ADHD?</h3>
        <p>
          They work better for ADHD than for almost any other group &mdash;
          immediate, visible, frequent feedback suits how ADHD brains respond
          to consequences &mdash; but not automatically. The chart must pay
          out same-day, price tiny steps rather than grand outcomes, and be
          faded deliberately once habits hold. A chart that has run for
          months without changing the underlying routine is decoration, not
          intervention.
        </p>
        <h3>Should homework struggles mean I get my child evaluated?</h3>
        <p>
          If battles are severe, persistent across home and school, and
          paired with other signs &mdash; chronic forgetfulness, impulsive
          behavior, inability to finish time-bound tasks &mdash; a
          conversation with your pediatrician or a licensed mental health
          professional is a reasonable next step. Only a qualified clinician
          can evaluate and diagnose ADHD. Evaluation is information, not
          verdict: it opens the door to school accommodations and
          better-matched strategies.
        </p>
        <h3>What if none of these strategies work for my child?</h3>
        <p>
          Some children burn through every chart and timer on this list
          &mdash; a normal outcome, not a parenting failure. It usually means
          the bottleneck is elsewhere: an unrecognized learning difficulty,
          anxiety, poor sleep, or a plan too ambitious to survive a real
          Tuesday. Strip back to one small habit, check whether the work
          itself is too hard, and bring in your pediatrician or a mental
          health professional if the pattern persists.
        </p>
      </section>
    </>
  );
}
