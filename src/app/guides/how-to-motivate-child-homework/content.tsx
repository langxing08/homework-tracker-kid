import Link from 'next/link';

export const FAQS: [string, string][] = [
  [
    "How do I motivate my child to do homework without yelling?",
    "You lower the stakes and change the structure, not the volume. Yelling, nagging, and lectures all signal that homework is a conflict between the two of you, which gives your child something to push against. Replace the pressure with a fixed start time, a short written plan your child helps build, and a small consistent reward for completed sessions. When the routine carries the authority, you get to stop being the enforcer — and most of the yelling stops on its own.",
  ],
  [
    "Should I pay my child for good grades?",
    "Most research on motivation says no, or at least not directly. Grades depend partly on things your child cannot fully control — test difficulty, grading style, how the material was taught. Paying for outcomes you do not control invites anxiety and gaming. Pay for process instead: a small, consistent number of points for a completed homework session. Effort is fully within your child's control, which is exactly what makes it fair to reward.",
  ],
  [
    "What is the difference between a bribe and a reward?",
    "Timing and who initiates. A bribe is offered mid-meltdown to stop behavior that is already happening — it teaches your child that resisting first pays. A reward is agreed on in advance, when everyone is calm, for a specific behavior that is fully within your child's control. Same dollar, same sticker, completely different lesson. Always set the deal before the work starts, never during the standoff.",
  ],
  [
    "How long should the 2-week reset take before I see results?",
    "Expect week one to be rough — the old dynamics do not disappear just because you announced a change. Most families see real movement somewhere in week two: fewer reminders, faster starts, less friction at the transition. Judge the system at the end of week two, not at the end of day two. If nothing has shifted after three or four consistent weeks, that is a signal to look at skill gaps or attention, not to tighten the screws.",
  ],
  [
    "My child only works when I sit next to them. Is that a problem?",
    "It is a common and fixable middle stage, not a failure. Fade your presence gradually: sit beside them for a week, then across the table, then check in at the start and end only. Keep the fixed start time and the written plan constant through the whole fade, so the structure — not your proximity — becomes the thing that starts the work. If your child genuinely cannot begin or sustain any work alone even with the structure in place, mention it at a teacher conference or pediatric check-in.",
  ],
];

export function GuideContent() {
  return (
    <>
      <p>
        The nightly battle happens because supervision feels like pressure,
        and pressure gives kids something to push against &mdash; so
        nagging, bribing, and lecturing all backfire the same way: they make
        homework about the parent, not the child. What works is the opposite
        trade &mdash; real ownership of a small, visible system: a fixed
        start time, a plan your child helped write, points for effort rather
        than grades. This guide covers why battles start, the psychology of
        motivation in plain English, and a two-week reset you can run this
        month.
      </p>

      <section>
        <h2>Why the Nightly Battle Happens</h2>
        <p>
          If homework ends in tears most evenings, you have probably tried the
          standard toolkit already: reminders, then louder reminders, then a
          bribe, then a lecture about responsibility. Each tool works once or
          twice. Then it stops working, and the evening gets worse.
        </p>
        <p>
          That is not a discipline problem. It is a dynamics problem. When you
          nag, your reminder becomes the trigger that starts the work &mdash;
          which means your child&rsquo;s brain learns to wait for the third or
          fourth prompt, because that is the pattern it has been trained on.
          Homework now requires your voice to begin. You have accidentally made
          yourself part of the routine.
        </p>
        <p>
          Lectures fail for a different reason. A lecture about responsibility
          positions you as the prosecutor and your child as the defendant, and
          the fastest way to end a prosecution is to stop engaging. Kids who
          hear the same speech every night learn to go flat and wait it out.
          The words stop meaning anything around the fourth repetition.
        </p>
        <p>
          Bribes fail the most quietly. &ldquo;Finish the worksheet and you can
          have screen time&rdquo; gets the worksheet done tonight &mdash; but
          it also sends a message: this work is so unpleasant that someone
          must be paid to endure it. Each night the price quietly rises, and
          the moment you cannot pay, the work stops. You are not building
          motivation. You are renting compliance.
        </p>
        <p>
          Notice what all three have in common: they put you in the center of
          the homework. Your reminders start it, your lecture supervises it,
          your bribe pays for it. The battle is not really about math
          worksheets. It is about two people sharing one job, and both of them
          resenting the arrangement. The fix is not a better argument. It is a
          different structure.
        </p>
      </section>

      <section>
        <h2>The Motivation Framework: Autonomy, Competence, Relatedness</h2>
        <p>
          There is a well-studied answer to the question of where lasting
          motivation comes from. Psychologists Edward Deci and Richard Ryan
          developed <strong>self-determination theory</strong>, which has been
          applied to classrooms, workplaces, and homes for decades. Its core
          claim is simple: human beings do sustained, self-driven work when
          three needs are met &mdash; autonomy, competence, and relatedness.
        </p>
        <p>
          <strong>Autonomy</strong> is the feeling that the work is yours.
          Not unlimited choice &mdash; kids do not get to vote on whether
          homework exists &mdash; but genuine control inside a structure your
          child did not design alone but did help shape. Choosing the start
          time, building the checklist, deciding what comes first. A child
          who feels like an operator, not an object, stops fighting the
          machine.
        </p>
        <p>
          <strong>Competence</strong> is the feeling of getting better at
          something. It comes from work that is hard but doable, and from
          being able to <em>see</em> progress. This is why a visible record
          matters so much &mdash; a checked-off list or a chart filling up
          makes effort concrete in a way that praise and grades do not. Grades
          are a judgment handed down weeks later. A check mark is evidence,
          produced tonight, by your child.
        </p>
        <p>
          <strong>Relatedness</strong> is the feeling of being connected to
          people who are on your side. In homework terms, it means the work
          happens inside a warm relationship instead of against it. You are
          the coach and the scorekeeper, not the referee blowing the whistle
          every ninety seconds. A kid who feels hunted by 5 p.m. is not
          thinking about fractions.
        </p>
        <p>
          Now run the nightly battle back through this framework. Nagging
          removes autonomy &mdash; the work is being done <em>to</em> the
          child. Lectures remove relatedness &mdash; the relationship becomes
          the enforcement mechanism. Bribes quietly remove competence &mdash;
          if the work were worth doing, why does it pay? All three tools
          attack the exact needs that produce motivation. They do not fail
          because you executed them badly. They fail by design.
        </p>
        <p>
          One more principle from the research deserves a plain-English
          name: the <strong>overjustification effect</strong>. When you give a
          big, flashy reward for something a child was already willing to do,
          their internal reason (&ldquo;I kind of liked finishing my
          list&rdquo;) gets crowded out by the external one
          (&ldquo;I do this for the prize&rdquo;). Take the prize away and
          less motivation remains than before you started rewarding. The
          lesson is not that rewards are forbidden &mdash; it is that they
          should be small, predictable, and tied to effort, so they stay a
          scorekeeping system rather than the whole reason for playing. We
          go deeper on this in our{" "}
          <a href="/guides/token-economy-for-kids">token economy guide</a>,
          which covers the difference between systems that support motivation
          and systems that smother it.
        </p>
      </section>

      <section>
        <h2>Structural Fixes: Fixed Start Time, Visible Plan, Owned Checklist</h2>
        <p>
          Motivation is not a speech you deliver. It is a set of structures
          that make the right behavior the easiest behavior. Three structures
          do most of the heavy lifting.
        </p>
        <h3>A fixed start time</h3>
        <p>
          Homework starts at the same time every school day &mdash; say 4:00,
          after a snack and a short break. The time is decided once, at a
          family meeting, not renegotiated nightly. This single change removes
          the &ldquo;when&rdquo; argument from the table forever, and it hands
          the starting cue to the clock instead of to your voice. A clock
          never nags, never sounds angry, and never starts an argument. Our{" "}
          <a href="/guides/after-school-homework-routine">after-school homework routine guide</a>{" "}
          breaks down everything that should happen in the ninety minutes
          before that start time, because a collapsed afternoon makes even a
          perfect start time fail.
        </p>
        <h3>A visible plan</h3>
        <p>
          The night&rsquo;s work sits somewhere your child can see it from
          their chair &mdash; a whiteboard, a paper on the wall, a shared
          screen. The plan answers three questions before they are asked:
          what gets done, in what order, and what marks &ldquo;done.&rdquo;
          Vague assignments are where resistance hides; a list of three
          concrete items is where it runs out of places to hide. A weekly
          version of this grid &mdash; one row per day, filled in together on
          Sundays &mdash; is the exact layout in our{" "}
          <a href="/guides/weekly-homework-schedule-template">weekly homework schedule template</a>.
        </p>
        <h3>A checklist your child owns</h3>
        <p>
          Your child writes the list, marks the points, and checks the boxes.
          You do not. (The medium matters less than the ownership — our{" "}
          <a href="/guides/track-child-homework">tracking methods comparison</a>{" "}
          covers the options, from portal to dedicated tracker.) This is the cheapest transfer of ownership in parenting,
          and it changes what the document <em>is</em>: when you check the
          boxes, it is a report about your kid; when they check the boxes, it
          is a record they are keeping. Same paper, different psychology.
          Your job shrinks to one calm question at the end of the session:
          did everything get checked honestly?
        </p>
        <p>
          If you want that structure ready-made, the week view in{" "}
          <Link href="/">Homework Tracker</Link>{" "}
          gives you the grid, the points, and the check-offs in one place,
          visible from your parent workspace &mdash; your child never needs an
          account of their own, and you can{" "}
          <a href="/api/auth/google/login?redirectTo=%2Fapp%2Fprogress">
            start your free trial here
          </a>
          .
        </p>
      </section>

      <section>
        <h2>Pay for Process, Not Grades</h2>
        <p>
          Somewhere in this reset you will ask the money question: should
          there be rewards at all? The honest answer is that small, boring,
          consistent rewards for effort work &mdash; and rewards for grades
          mostly do not.
        </p>
        <p>
          The distinction is control. A grade depends on things your child
          cannot fully control: how hard the test was, how the teacher grades,
          whether the unit made sense when it was taught. Rewarding outcomes
          your child does not control feels arbitrary from the inside, and
          arbitrary pay produces anxiety, not effort. &ldquo;Process,&rdquo;
          by contrast, is entirely theirs: did the session happen, did the
          list get finished, was the work honest. Effort is one hundred
          percent within your child&rsquo;s power tonight, which is exactly
          what makes it fair to pay for.
        </p>
        <p>
          So the deal is simple and unchanging: one completed session earns
          one small, fixed reward &mdash; a point, a token, a tally mark.
          Same amount every day. Not double for a great worksheet, not zero
          for a sloppy one. The moment points start grading quality, they
          stop measuring effort and start measuring approval, and you are
          back to renting compliance.
        </p>
        <p>
          Keep the rewards small and the exchange rate stable. A point is a
          record, not a jackpot. Kids who earn tokens toward a modest weekend
          privilege stay focused on the streak; kids who earn lavish prizes
          start optimizing for the prize, which is the overjustification trap
          again. If you want the full architecture &mdash; what to use as
          tokens, what they buy, when to phase them out &mdash; the{" "}
          <a href="/guides/token-economy-for-kids">token economy guide</a>{" "}
          covers it step by step, and the{" "}
          <a href="/guides/homework-reward-chart">homework reward chart guide</a>{" "}
          shows how to make the accumulating points visible on paper.
        </p>
        <p>
          And notice what this system does to your role. You are no longer
          the pressure or the prize &mdash; you are the scorekeeper. The
          scorekeeper does not argue with the players. They update the board,
          answer questions about the rules, and stay boringly neutral when a
          session goes badly. Boring neutrality, sustained for weeks, is what
          finally lets the structure do the motivating.
        </p>
      </section>

      <section>
        <h2>When It&rsquo;s Not Motivation: Skill Gaps, Anxiety, and Attention</h2>
        <p>
          Sometimes what looks like a motivation problem is not one, and no
          amount of structure or points will fix it. Three patterns get
          mislabeled as laziness most often.
        </p>
        <p>
          <strong>Skill gaps.</strong> A child who cannot do the work will
          avoid the work, and avoidance looks identical to refusal from
          across the kitchen table. The tell is usually specificity: the
          battle happens at math and never at reading, or it started the
          same month the fractions unit started. The fix is academic support
          &mdash; a conversation with the teacher, targeted practice, maybe
          tutoring &mdash; not a steeper reward.
        </p>
        <p>
          <strong>Anxiety.</strong> Some kids stall at homework because the
          stakes feel enormous to them &mdash; perfectionism, fear of
          mistakes, a blank page that feels like a verdict. The signs include
          physical complaints before sessions, erasing and redoing, meltdowns
          over small corrections. Structure helps, but anxiety deserves
          gentler handling than a point system, and persistent anxiety
          deserves professional support.
        </p>
        <p>
          <strong>Attention issues.</strong> A child who wants to comply and
          genuinely cannot sustain focus is not being defiant, even when it
          looks like defiance from the outside. If your child starts strong
          and dissolves within minutes, every single night, across subjects
          &mdash; that pattern is worth a professional conversation.
        </p>
        <p>
          None of this is a diagnosis, and this guide will not hand you one.
          The rule of thumb: if a solid structure has run consistently for
          several weeks and the pattern has not budged &mdash; or if your gut
          says something deeper is going on &mdash; bring it to your
          child&rsquo;s teacher, your pediatrician, or a school counselor.
          Asking for an expert eye is not giving up on the system. It is the
          same move as everything else in this guide: matching the response
          to the actual problem instead of to the most visible behavior.
        </p>
      </section>

      <section>
        <h2>A 2-Week Reset Plan</h2>
        <p>
          Here is the whole approach compressed into two weeks. The plan
          assumes evenings currently go badly; it works best when you run it
          exactly as written, without skipping the boring parts &mdash; the
          boring parts are the parts that matter.
        </p>
        <h3>Day 1: The family meeting</h3>
        <p>
          Call a short meeting when everyone is calm &mdash; weekend morning,
          not mid-standoff. Name the problem without blame: homework
          evenings are miserable for everyone, and that is going to change.
          Announce the new deal in three sentences: homework starts at a
          fixed time, the list belongs to your child, and each completed
          session earns a point. Let your child pick the start time from two
          acceptable options &mdash; autonomy means real choices inside your
          boundaries. Keep the meeting under ten minutes and end it kindly.
        </p>
        <h3>Days 1&ndash;14: One fixed anchor</h3>
        <p>
          The start time is the anchor, and it does not move for two weeks
          &mdash; not for a good day, not for a bad day, not because
          practice ran late (shift the whole session earlier instead).
          Everything else can flex; the anchor cannot. Consistency here is
          what teaches your child&rsquo;s brain the new cue, and a brain
          needs repetition, not brilliance.
        </p>
        <h3>Days 1&ndash;14: One chart</h3>
        <p>
          Put a single chart where homework happens &mdash; days across the
          top, a point per completed session, checked by your child. Paper is
          fine; visible beats elegant. During the first week your only jobs
          are holding the start time and staying calm at the transition.
          Expect resistance in week one anyway: the old system fought for its
          life, and testing whether the new rules are real is your
          child&rsquo;s job. The answer is the same calm sequence every
          evening, with the chart doing the talking.
        </p>
        <h3>Day 7 and Day 14: The weekly review</h3>
        <p>
          Each Sunday, sit for ten minutes and review the week together.
          Count the points, hand over whatever they earn, and ask two
          questions: what worked, and what should change? Then actually make
          one small change if your child proposes it &mdash; the review is
          where ownership compounds. By the second review you are looking at
          data instead of at a power struggle, and most families find the
          conversation has changed shape entirely.
        </p>
        <p>
          After two weeks, keep what worked and adjust one thing at a time.
          If the evenings have visibly improved, hold the course &mdash;
          systems like this get stronger with age. If nothing has budged,
          reread the section on skill gaps, anxiety, and attention before
          you tighten anything, and consider bringing in a professional
          perspective. (If attention is the theme in your house, our{" "}
          <a href="/guides/adhd-homework-guide">ADHD and homework guide</a>{" "}
          goes deeper on routines and faster-feedback charts.) Either way, the nightly battle was never a fact of
          childhood. It was a system, and systems can be replaced.
        </p>
      </section>

      <section>
        <h2>Frequently Asked Questions</h2>
        {FAQS.map(([q, a]) => (
          <div key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </div>
        ))}
      </section>
    </>
  );
}
