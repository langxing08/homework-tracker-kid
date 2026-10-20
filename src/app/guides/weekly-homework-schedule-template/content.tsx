import Link from 'next/link';

export const FAQS: [string, string][] = [
  [
    "What age is a weekly homework schedule template for?",
    "Kindergarten through fifth grade is the sweet spot. For K-2, the parent fills in the schedule and the child only checks the Done column; for grades 3-5, the child should help fill it in and gradually own most of it. Middle schoolers can use the same five-column layout, with the Subject focus column becoming the place they break big assignments into smaller pieces.",
  ],
  [
    "Should homework happen at the same time every day?",
    "Same start time, yes — same duration, no. A fixed start (say, 4:00 p.m. after a snack and a break) builds the habit, because the brain learns cues, not clock lengths. The work should end when the list is done, whether that takes fifteen minutes or forty. Fix the duration instead and a fast finisher learns to dawdle while a slow worker learns to panic.",
  ],
  [
    "How many points should each homework session be worth?",
    "Keep it boring and flat: the same small number every day, for example one point per completed session or two on deliberately heavy nights. Resist grading points by mood or quality — once points become a judgment of how well your child performed, they stop measuring effort and start measuring approval.",
  ],
  [
    "My child checks the box without actually doing the work. What now?",
    "Move verification into the routine, not into interrogation. The rule in most families: checking the box earns the point, and points are confirmed at a quick end-of-week review together — backpack, folder, teacher portal if you use one. A dishonest check costs the point for that day, stated in advance and applied without a lecture. Chronic skipping is usually an I-can't, not an I-won't — ask what got in the way.",
  ],
  [
    "Paper or digital — which should we start with?",
    "Start with paper, on the fridge or wherever homework happens. It is zero-setup, your child can physically mark it, and it survives dropped tablets. Move to a shared digital view only when the paper system is working and a specific pain has appeared — typically two working parents who both need the week visible, or a child who wants to check the schedule without walking to the kitchen.",
  ],
];

export function GuideContent() {
  return (
    <>
      <p>
        Yes &mdash; the template is right below, and you can copy it onto a
        sheet of paper or a whiteboard in about five minutes. It is a simple
        five-column weekly grid designed for kindergarten through fifth
        grade, with filled-in examples for each grade band so you can see
        what a realistic week looks like before you draw your own. This
        guide also covers the three rules that keep a schedule alive past
        week one, the most common ways these grids die by mid-October, and
        how to tell when your family is ready to move from paper to a
        shared digital view.
      </p>

      <section>
        <h2>The Weekly Homework Schedule Template (Blank)</h2>
        <p>
          Here is the entire template. Five columns, one row per day,
          nothing fancy. Copy it by hand onto paper, or recreate it in any
          notes app &mdash; the grid is the product. And do the copying with
          your child, not for them: a schedule they helped draw becomes
          theirs, while a schedule that appears fully formed on the fridge
          stays yours.
        </p>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Homework time</th>
              <th>Subject focus</th>
              <th>Points earned</th>
              <th>Done</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Mon</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td>Tue</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td>Wed</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td>Thu</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td>Fri</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td>Sat/Sun</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>
        <p>What each column is for:</p>
        <ul>
          <li>
            <strong>Day.</strong> One row per school day, plus a weekend row
            for families with reading logs or Monday-deadline projects. If
            your school assigns nothing on Fridays, leave the row but cross
            it out &mdash; a visibly free Friday is itself a small reward,
            and it reminds everyone the weekend is protected.
          </li>
          <li>
            <strong>Homework time.</strong> The <em>start time</em> of the
            session, not a duration. &ldquo;4:00&rdquo; means homework starts
            at four; it does <em>not</em> mean &ldquo;one hour of
            homework.&rdquo; The session ends when the list is done. This one
            distinction matters more than anything else on the page, and we
            will return to it below.
          </li>
          <li>
            <strong>Subject focus.</strong> The predictable center of that
            day&rsquo;s session: &ldquo;math sheet + 15 min reading&rdquo; on
            Monday, &ldquo;spelling practice&rdquo; on Thursday. Treat it as
            a default, not a cage &mdash; whatever the teacher assigned today
            always outranks the plan.
          </li>
          <li>
            <strong>Points earned.</strong> One small tally per completed
            session. Points make effort visible and feed whatever reward
            system your family runs &mdash; a small privilege, weekend screen
            time, or a fuller chart like the one in our{" "}
            <a href="/guides/homework-reward-chart">homework reward chart guide</a>.
          </li>
          <li>
            <strong>Done.</strong> One checkbox, checked by the child, never
            by the parent. This tiny act of ownership is what separates
            schedules that last a semester from schedules that get ignored by
            October.
          </li>
        </ul>
        <p>
          Where should it live? Wherever homework actually happens &mdash;
          the fridge door, the wall by the kitchen table, the front cover of
          a binder. The test is simple: your child should be able to see the
          grid from their homework seat without getting up. If it lives in a
          drawer, it does not exist.
        </p>
      </section>

      <section>
        <h2>
          Filled-In Examples for K&ndash;2, 3&ndash;5, and Activity-Heavy Weeks
        </h2>
        <p>
          A blank grid is easy; knowing what to write in it is the hard part.
          These three examples are realistic starting points, not ideals.
          Copy the one closest to your family and shift the times to match
          your real afternoons. For everything that happens around these
          sessions &mdash; the snack, the break, the reset before work
          starts &mdash; see our{" "}
          <a href="/guides/after-school-homework-routine">after-school homework routine guide</a>,
          which breaks the daily sequence down block by block.
        </p>

        <h3>Example 1: K&ndash;2 (short sessions, parent nearby)</h3>
        <p>
          Young kids need short, almost-daily sessions &mdash; think ten to
          twenty minutes of actual work &mdash; and a grown-up within reach
          the whole time. The subject focus stays very simple, and reading
          appears every day because for this age it usually is the homework.
        </p>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Homework time</th>
              <th>Subject focus</th>
              <th>Points earned</th>
              <th>Done</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Mon</td>
              <td>4:00</td>
              <td>Letter/sight-word practice + read to me</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Tue</td>
              <td>4:00</td>
              <td>Math page + read to me</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Wed</td>
              <td>4:00</td>
              <td>Teacher folder + read to me</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Thu</td>
              <td>4:00</td>
              <td>Library book + read to me</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Fri</td>
              <td>&mdash;</td>
              <td>No homework Friday</td>
              <td>&mdash;</td>
              <td>&mdash;</td>
            </tr>
            <tr>
              <td>Sat/Sun</td>
              <td>Sat 10:00</td>
              <td>Weekend reading (kid&rsquo;s pick of book)</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
          </tbody>
        </table>

        <h3>Example 2: Grades 3&ndash;5 (longer sessions, kid-led)</h3>
        <p>
          Older elementary kids can plan more of the week themselves, and the
          schedule should hand them that room. Notice the Thursday entry: a
          standing &ldquo;big project&rdquo; slot stops Sunday-night
          surprises before they start, even in weeks when nothing is due.
        </p>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Homework time</th>
              <th>Subject focus</th>
              <th>Points earned</th>
              <th>Done</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Mon</td>
              <td>4:15</td>
              <td>Math worksheet + 20 min reading</td>
              <td>2</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Tue</td>
              <td>4:15</td>
              <td>Writing/journal + 20 min reading</td>
              <td>2</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Wed</td>
              <td>4:15</td>
              <td>Math + study spelling list</td>
              <td>2</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Thu</td>
              <td>4:15</td>
              <td>Big-project slot (15&ndash;20 min) + reading</td>
              <td>2</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Fri</td>
              <td>4:15</td>
              <td>Finish the week&rsquo;s leftovers (often none)</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Sat/Sun</td>
              <td>Sun 4:00</td>
              <td>Plan next week + 20 min reading</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
          </tbody>
        </table>

        <h3>Example 3: Activity-heavy weeks (soccer, lessons, late pickups)</h3>
        <p>
          When two evenings disappear into practices and carpools, do not
          pretend the week is normal. Compress those days on purpose instead
          of improvising them at 7 p.m. This example assumes Tuesday and
          Thursday have a 5:30 practice with a hard leave-by-five window.
        </p>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Homework time</th>
              <th>Subject focus</th>
              <th>Points earned</th>
              <th>Done</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Mon</td>
              <td>4:00</td>
              <td>Full session: math + reading (heavier day)</td>
              <td>2</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Tue</td>
              <td>3:45</td>
              <td>Quick hit: reading log only, 15 min before practice</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Wed</td>
              <td>4:00</td>
              <td>Full session: writing + study spelling</td>
              <td>2</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Thu</td>
              <td>3:45</td>
              <td>Quick hit: spelling practice in the car</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Fri</td>
              <td>4:00</td>
              <td>Catch-up: whatever slipped from Tue/Thu</td>
              <td>2</td>
              <td>&#9744;</td>
            </tr>
            <tr>
              <td>Sat/Sun</td>
              <td>Sat 9:30</td>
              <td>Weekend reading + prep Monday items</td>
              <td>1</td>
              <td>&#9744;</td>
            </tr>
          </tbody>
        </table>
        <p>
          The pattern to steal from example three: heavy days absorb work
          from light days, on purpose. Tuesday only holds fifteen minutes, so
          Monday and Friday deliberately carry more. That is real planning
          &mdash; and it is the actual skill this template exists to teach,
          far more than any single homework session.
        </p>
      </section>

      <section>
        <h2>The Three Rules That Make a Schedule Stick</h2>
        <p>
          Most weekly schedules die in week two, and it is almost never the
          grid&rsquo;s fault. It is one of three missing rules.
        </p>
        <h3>Rule 1: Fix the start time, not the duration</h3>
        <p>
          Write &ldquo;4:00&rdquo; in the Homework time column, never
          &ldquo;30 minutes.&rdquo; A fixed start gives your child&rsquo;s
          brain a cue to respond to &mdash; the same way a school bell works
          &mdash; and it removes the daily negotiation over <em>when</em>.
          A fixed duration teaches the wrong lesson instead: fast finishers
          learn to stretch ten minutes of work into the whole block, and
          slower workers learn that effort does not end the session anyway,
          so why hurry? The session ends when the list is done. That is the
          deal, every single day, and holding up your end of it is what makes
          your child trust the system.
        </p>
        <h3>Rule 2: The child checks the boxes &mdash; the parent never does</h3>
        <p>
          This is the cheapest ownership transfer in parenting. Filling in
          &ldquo;Points earned&rdquo; and ticking &ldquo;Done&rdquo; takes
          your child five seconds, and it changes who the schedule belongs
          to. When you check the box, the schedule is a report about your
          kid. When they check the box, it is a record they are keeping.
          Same grid, completely different psychology. Your job shrinks to one
          question at the end of each session: &ldquo;Did everything get
          checked honestly?&rdquo; (Why ownership moves the needle this much
          &mdash; and what to pair it with &mdash; is the heart of our guide
          to{" "}
          <a href="/guides/how-to-motivate-child-homework">motivating kids to do homework</a>.)
        </p>
        <h3>Rule 3: Ten minutes together on Sunday to plan the week</h3>
        <p>
          Sunday evening, sit down with your child and the grid for ten
          minutes. Look at what is coming &mdash; the spelling test on
          Friday, the project due Tuesday, soccer on Thursday &mdash; and
          fill the week in together. Ten minutes is short enough that it
          actually happens and long enough to catch next week&rsquo;s
          disasters while they are still small. Skip this meeting and the
          grid silently goes stale; a stale grid is dead within days, because
          everyone can see it stopped matching reality. By the third or
          fourth week, let your child run the meeting while you watch.
        </p>
        <p>
          Three rules, none of them optional. A schedule with a fixed start,
          child-checked boxes, and a weekly refresh survives busy seasons
          and sick weeks. A beautiful grid missing any one of the three
          usually does not survive the month.
        </p>
      </section>

      <section>
        <h2>Common Failure Points and Fixes</h2>
        <h3>Monday collapses</h3>
        <p>
          Week one is exciting. Monday of week two, the novelty is gone and
          the schedule meets real resistance for the first time. Plan for
          it: expect week two to be worse than week one, and judge nothing
          until week three. If Monday specifically keeps failing, look at
          the Sunday side &mdash; late weekends make Monday starts brutal,
          and the fix is an earlier Sunday bedtime, not a stricter schedule.
          And if week two brings more than fading novelty &mdash; real
          trouble sitting down and sustaining focus &mdash; the{" "}
          <a href="/guides/adhd-homework-guide">ADHD homework guide</a>{" "}
          covers schedules and routines built for that wiring.
        </p>
        <h3>Homework loads swing wildly</h3>
        <p>
          Some nights the folder comes home empty; other nights a project
          and two worksheets arrive together. Do not treat this as the
          schedule failing &mdash; treat it as information. Keep the start
          time immovable and let the content flex: empty nights get reading
          or unfinished-project minutes, heavy nights borrow from tomorrow.
          If one weekday is <em>always</em> heavy, move your big-project slot
          away from it at the Sunday meeting.
        </p>
        <h3>Your child secretly skips sessions</h3>
        <p>
          A checked box with no work behind it means the points feel free.
          Tighten the loop: checking happens only after you have{" "}
          <em>seen</em> the finished work &mdash; a glance, not an
          interrogation &mdash; and a dishonest check costs the point for
          that day, stated calmly and in advance. For a deeper comparison of
          ways to keep tabs on assignments (school portals, paper planners,
          shared systems), read our{" "}
          <a href="/guides/track-child-homework">guide to tracking your child&rsquo;s homework</a>.
        </p>
        <h3>The parent forgets first</h3>
        <p>
          The quietest schedule killer is you. You get busy, nobody reminds{" "}
          <em>you</em>, the Sunday meeting gets skipped twice, and the grid
          on the fridge becomes wallpaper. Anchor the planning session to
          something that already happens every week &mdash; right after
          Sunday dinner, before the backpack reset &mdash; so it does not
          depend on memory. When the kid is the one asking &ldquo;can we do
          the schedule?&rdquo; the system has become self-sustaining. And for
          the nightly sequence itself, the{" "}
          <a href="/guides/after-school-homework-routine">after-school routine guide</a>{" "}
          shows how each block hands off to the next one.
        </p>
      </section>

      <section>
        <h2>When to Move from Paper to a Shared Digital View</h2>
        <p>
          Paper is the right starting medium for almost every family: free,
          instant, visible from across the room, and physically checkable by
          a six-year-old. Do not rush past it &mdash; a paper system that
          works beats a digital system that does not. But a few signals say
          the paper version has done its job and is now the bottleneck:
        </p>
        <ul>
          <li>
            <strong>Two households or two working parents.</strong> The
            schedule needs to be visible to adults who are not standing in
            your kitchen.
          </li>
          <li>
            <strong>Your child recites the week from memory instead of
            checking the wall.</strong> If your fourth-grader has
            internalized the routine and wants to see what is left from
            anywhere in the house, paper is adding friction.
          </li>
          <li>
            <strong>The points ledger is getting complicated.</strong> When
            tallying points by hand starts taking longer than the homework,
            automating it is not indulgence &mdash; it is maintenance.
          </li>
        </ul>
        <p>
          The transition should keep the same three rules: a fixed start
          time, the child marking their own work, and a weekly look-ahead
          together. Change the medium, not the system &mdash; whatever made
          the paper version work is what will make the digital one work.
        </p>
        <p>
          If you reach that point, the weekly view in{" "}
          <Link href="/">Homework Tracker</Link>{" "}
          mirrors this exact grid &mdash; days, subjects, and points your
          child checks off themselves, visible to you from your parent
          workspace &mdash; so the paper system your family already learned
          transfers over without starting from scratch. You can{" "}
          <a href="/api/auth/google/login?redirectTo=%2Fapp%2Fprogress">
            start a free trial here
          </a>
          .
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
