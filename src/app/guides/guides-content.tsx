import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { GUIDES, guideBySlug, type Guide } from '@/lib/guides';
import styles from './hub.module.css';

export function guidesMetadata(): Metadata {
  return {
    title: 'Homework Guides for Parents — Homework Tracker',
    description: 'Practical guides for parents: track homework without nagging, build reward systems that last, and set after-school routines that stick. Written for families with elementary kids.',
    alternates: { canonical: '/guides' },
  };
}

/**
 * Scenario groups for the /guides hub. Every guide appears in exactly one
 * group (enforced by a test in guides.test.ts) so the hub doubles as a
 * complete index — no guide is reachable only from the sitemap.
 */
export const GUIDE_GROUPS: { id: string; title: string; blurb: string; slugs: string[] }[] = [
  {
    id: 'age-stage',
    title: 'By age & stage',
    blurb: 'What homework should look like right now — from the kindergarten packet to the edge of middle school.',
    slugs: [
      'kindergarten-homework-routine',
      'homework-by-age',
      'how-much-homework-by-grade',
      'homework-independence',
    ],
  },
  {
    id: 'subjects',
    title: 'By subject',
    blurb: 'Subject-specific routines for the three assignments that cause the most friction.',
    slugs: [
      'reading-homework-routine',
      'writing-homework-struggle',
      'child-struggles-with-math-homework',
    ],
  },
  {
    id: 'routines-systems',
    title: 'Routines & systems',
    blurb: 'After-school schedules, weekly plans, folders, and homework stations — the structure that carries the year.',
    slugs: [
      'after-school-homework-routine',
      'weekly-homework-schedule-template',
      'weekly-homework-planner',
      'long-term-project-planner',
      'homework-routine-audit',
      'homework-routine-working-parents',
      'homework-with-multiple-kids',
      'homework-two-households',
      'makeup-homework',
      'homework-folder-system',
      'homework-station-ideas',
      'new-semester-homework-reset',
      'new-semester-homework-schedule',
      'winter-break-homework',
      'back-to-school-homework-routine',
      'summer-homework-plan',
    ],
  },
  {
    id: 'problems',
    title: 'When homework goes wrong',
    blurb: 'Refusal, meltdowns, lying, missing work — and when it is attention or accommodation territory.',
    slugs: [
      'child-refuses-to-do-homework',
      'homework-meltdown',
      'child-lies-about-homework',
      'child-missing-assignments',
      'how-to-motivate-child-homework',
      'adhd-homework-guide',
      'homework-accommodations',
    ],
  },
  {
    id: 'tracking-rewards',
    title: 'Tracking & rewards',
    blurb: 'Seeing the week without nagging, and paying for effort in a way that lasts.',
    slugs: [
      'track-child-homework',
      'homework-tracker',
      'homework-tracker-for-parents',
      'homework-reward-chart',
      'homework-chart',
      'homework-reward-system',
      'token-economy-for-kids',
      'screen-time-rewards',
      'report-card-talk-rewards',
      'second-semester-goals-for-kids',
    ],
  },
  {
    id: 'comparisons',
    title: 'Charts, apps & comparisons',
    blurb: 'Honest comparisons before you commit to a tool.',
    slugs: [
      'printable-homework-chart-vs-app',
      'best-homework-apps-for-parents',
      'google-sheets-homework-tracker',
      'chore-chart-vs-homework-chart',
    ],
  },
];

function shortTitle(g: Guide): string {
  // H1s follow a "Topic: Subtitle" convention; the chip carries the topic.
  return g.h1.includes(': ') ? g.h1.split(': ')[0] : g.h1;
}

/**
 * Seasonal overlay (batch 7 C1 second upgrade): a cross-listed "in season
 * now" strip ABOVE the six complete-index groups. Slugs here also live in
 * exactly one GUIDE_GROUPS entry — the overlay never replaces the index, and
 * a test in guides.test.ts enforces the cross-list invariant. Rotate the
 * list by season (winter/January reset → spring testing → summer → August
 * back-to-school); rotation cadence is documented in the keyword-universe
 * v2 plan.
 */
export const SEASONAL_GROUP: { title: string; blurb: string; slugs: string[] } = {
  title: 'In season now: winter break → the January reset',
  blurb: 'The pages this stretch of the school year actually calls for — December\u2019s break packet and the second-semester restart, maintained for January 2027.',
  slugs: [
    'winter-break-homework',
    'new-semester-homework-reset',
    'new-semester-homework-schedule',
    'second-semester-goals-for-kids',
    'homework-routine-audit',
    'report-card-talk-rewards',
  ],
};

export function GuidesIndex() {
  return (
    <>
      <header className="site-header">
        <div className="container nav">
          <Link className="brand" href="/">Homework Tracker</Link>
          <a
            className="btn btn-outline"
            href={`/api/auth/google/login?redirectTo=${encodeURIComponent('/app/progress')}`}
          >Start free trial</a>
        </div>
      </header>
      <main className="legal">
        <article>
          <p className="kicker">Guides for parents</p>
          <h1>Homework guides for parents</h1>
          <p className="muted">Practical, tested approaches to tracking schoolwork, motivating kids, and building routines that survive October. Browse by the situation you are in:</p>
          <nav className={styles.hubToc} aria-label="Guide groups">
            <a href="#this-season">In season now</a>
            {GUIDE_GROUPS.map((grp) => (
              <a key={grp.id} href={`#${grp.id}`}>{grp.title}</a>
            ))}
            <a href="#tools">Free tools</a>
          </nav>
          <section id="this-season" className={styles.guideGroup} data-seasonal="true">
            <h2>{SEASONAL_GROUP.title}</h2>
            <p className="muted">{SEASONAL_GROUP.blurb}</p>
            <div className={styles.guideChips}>
              {SEASONAL_GROUP.slugs.map((slug) => {
                const g = guideBySlug(slug);
                return g ? (
                  <Link key={slug} href={`/guides/${slug}`} className={styles.guideChip}>
                    {shortTitle(g)}
                  </Link>
                ) : null;
              })}
              <a
                href="/tools/reward-chart-generator?preset=winter-break"
                className={styles.guideChip}
              >
                Winter Break Chart (tool)
              </a>
              <a
                href="/tools/reward-chart-generator?preset=new-semester"
                className={styles.guideChip}
              >
                New Semester Chart (tool)
              </a>
            </div>
          </section>
          {GUIDE_GROUPS.map((grp) => (
            <section key={grp.id} id={grp.id} className={styles.guideGroup}>
              <h2>{grp.title}</h2>
              <p className="muted">{grp.blurb}</p>
              <div className={styles.guideChips}>
                {grp.slugs.map((slug) => {
                  const g = guideBySlug(slug);
                  return g ? (
                    <Link key={slug} href={`/guides/${slug}`} className={styles.guideChip}>
                      {shortTitle(g)}
                    </Link>
                  ) : null;
                })}
              </div>
            </section>
          ))}
          <h2 id="tools" style={{ marginTop: 42 }}>Free printable tools</h2>
          <div className="guides-list">
            <Link href="/tools/reward-chart-generator" className="guide-card">
              <span className="kicker">Chart maker</span>
              <h2>Homework Reward Chart Generator</h2>
              <p className="muted">Pick behaviors, days, stars or points, and rewards — print a chart that works, with three built-in templates.</p>
            </Link>
            <Link href="/tools/homework-contract-generator" className="guide-card">
              <span className="kicker">Contract maker</span>
              <h2>Homework Contract Generator</h2>
              <p className="muted">Kid clauses, parent clauses, rewards, consequences, signatures — including a New Semester Reset Pack.</p>
            </Link>
            <Link href="/tools/routine-checklist-generator" className="guide-card">
              <span className="kicker">Checklist maker</span>
              <h2>Routine Checklist Generator</h2>
              <p className="muted">Build the after-school sequence with your child — snack, reset, homework, free time — and print it for the fridge.</p>
            </Link>
          </div>
        </article>
      </main>
    </>
  );
}
