import matter from 'gray-matter';

/**
 * Guides registry — static, no build-time generation step.
 *
 * Root cause of the /guides 500s: the registry previously lived in
 * src/lib/guides-data.generated.ts, a file baked by
 * scripts/build-guides-registry.mjs (npm prebuild / `guides:registry`).
 * That module was a build ARTIFACT: publishing paths that invoke
 * `next build` directly (opennextjs-cloudflare build/preview skip npm
 * lifecycle hooks) never regenerated it, so deployments consumed whatever
 * stale or missing copy happened to be committed, and guides absent from it
 * (homework-chart, homework-by-age, homework-assignment-tracker) crashed
 * with 500 at content lookup.
 *
 * Fix: every guide's MDX source is STATICALLY IMPORTED below (`?raw` —
 * resolved by the webpack `asset/source` rule in next.config.ts for
 * `next build`, natively by Vite/vitest for tests). The bundler embeds each
 * file as a string, so the same data is available during build prerendering
 * AND at runtime on the Cloudflare worker, with no generation step in any
 * build path. Frontmatter is parsed here with gray-matter using exactly the
 * rules the old generator applied (validation, og defaults, order fallback,
 * sort order), so the exported GUIDES/guideBody output is identical to a
 * fresh generated registry.
 *
 * Adding a guide: create content/guides/<slug>.mdx, add one import line +
 * SOURCES entry below, and add the static route page.tsx
 * (src/app/guides/<slug>/page.tsx, same shape as the siblings).
 *
 * Invalid slugs keep the existing contract: guideBySlug returns undefined,
 * guideBody throws "guide not found: <slug>".
 */
/**
 * The `?raw` import typing lives in src/lib/guides-mdx-raw.d.ts, NOT here:
 * a `declare module` inside a module file is an augmentation and fails
 * `next build`'s type check ("Invalid module name in augmentation"), while
 * ambient declarations must sit in a global (import/export-free) .d.ts,
 * which tsconfig.json's include of every TypeScript file already covers.
 */

import adhdHomeworkGuideSource from '../../content/guides/adhd-homework-guide.mdx?raw';
import afterSchoolHomeworkRoutineSource from '../../content/guides/after-school-homework-routine.mdx?raw';
import backToSchoolHomeworkRoutineSource from '../../content/guides/back-to-school-homework-routine.mdx?raw';
import bestHomeworkAppsForParentsSource from '../../content/guides/best-homework-apps-for-parents.mdx?raw';
import childLiesAboutHomeworkSource from '../../content/guides/child-lies-about-homework.mdx?raw';
import childMissingAssignmentsSource from '../../content/guides/child-missing-assignments.mdx?raw';
import childRefusesToDoHomeworkSource from '../../content/guides/child-refuses-to-do-homework.mdx?raw';
import childStrugglesWithMathHomeworkSource from '../../content/guides/child-struggles-with-math-homework.mdx?raw';
import choreChartVsHomeworkChartSource from '../../content/guides/chore-chart-vs-homework-chart.mdx?raw';
import googleSheetsHomeworkTrackerSource from '../../content/guides/google-sheets-homework-tracker.mdx?raw';
import homeworkAccommodationsSource from '../../content/guides/homework-accommodations.mdx?raw';
import homeworkAssignmentTrackerSource from '../../content/guides/homework-assignment-tracker.mdx?raw';
import homeworkByAgeSource from '../../content/guides/homework-by-age.mdx?raw';
import homeworkChartSource from '../../content/guides/homework-chart.mdx?raw';
import homeworkContractSource from '../../content/guides/homework-contract.mdx?raw';
import homeworkFolderSystemSource from '../../content/guides/homework-folder-system.mdx?raw';
import homeworkIndependenceSource from '../../content/guides/homework-independence.mdx?raw';
import homeworkMeltdownSource from '../../content/guides/homework-meltdown.mdx?raw';
import homeworkRewardChartSource from '../../content/guides/homework-reward-chart.mdx?raw';
import homeworkRewardSystemSource from '../../content/guides/homework-reward-system.mdx?raw';
import homeworkRoutineAuditSource from '../../content/guides/homework-routine-audit.mdx?raw';
import homeworkRoutineWorkingParentsSource from '../../content/guides/homework-routine-working-parents.mdx?raw';
import homeworkStationIdeasSource from '../../content/guides/homework-station-ideas.mdx?raw';
import homeworkTrackerForParentsSource from '../../content/guides/homework-tracker-for-parents.mdx?raw';
import homeworkTrackerPrintableSource from '../../content/guides/homework-tracker-printable.mdx?raw';
import homeworkTrackerSource from '../../content/guides/homework-tracker.mdx?raw';
import homeworkTrackerTemplateSource from '../../content/guides/homework-tracker-template.mdx?raw';
import homeworkTwoHouseholdsSource from '../../content/guides/homework-two-households.mdx?raw';
import homeworkWithMultipleKidsSource from '../../content/guides/homework-with-multiple-kids.mdx?raw';
import howMuchHomeworkByGradeSource from '../../content/guides/how-much-homework-by-grade.mdx?raw';
import howToMotivateChildHomeworkSource from '../../content/guides/how-to-motivate-child-homework.mdx?raw';
import kindergartenHomeworkRoutineSource from '../../content/guides/kindergarten-homework-routine.mdx?raw';
import longTermProjectPlannerSource from '../../content/guides/long-term-project-planner.mdx?raw';
import makeupHomeworkSource from '../../content/guides/makeup-homework.mdx?raw';
import newSemesterHomeworkResetSource from '../../content/guides/new-semester-homework-reset.mdx?raw';
import newSemesterHomeworkScheduleSource from '../../content/guides/new-semester-homework-schedule.mdx?raw';
import printableHomeworkChartVsAppSource from '../../content/guides/printable-homework-chart-vs-app.mdx?raw';
import printableRewardChartSource from '../../content/guides/printable-reward-chart.mdx?raw';
import readingHomeworkRoutineSource from '../../content/guides/reading-homework-routine.mdx?raw';
import reportCardTalkRewardsSource from '../../content/guides/report-card-talk-rewards.mdx?raw';
import rewardChartForKidsSource from '../../content/guides/reward-chart-for-kids.mdx?raw';
import screenTimeRewardsSource from '../../content/guides/screen-time-rewards.mdx?raw';
import secondSemesterGoalsForKidsSource from '../../content/guides/second-semester-goals-for-kids.mdx?raw';
import summerHomeworkPlanSource from '../../content/guides/summer-homework-plan.mdx?raw';
import tokenEconomyForKidsSource from '../../content/guides/token-economy-for-kids.mdx?raw';
import trackChildHomeworkSource from '../../content/guides/track-child-homework.mdx?raw';
import weeklyHomeworkPlannerSource from '../../content/guides/weekly-homework-planner.mdx?raw';
import weeklyHomeworkScheduleTemplateSource from '../../content/guides/weekly-homework-schedule-template.mdx?raw';
import weeklyHomeworkTrackerSource from '../../content/guides/weekly-homework-tracker.mdx?raw';
import winterBreakHomeworkSource from '../../content/guides/winter-break-homework.mdx?raw';
import writingHomeworkStruggleSource from '../../content/guides/writing-homework-struggle.mdx?raw';

export type GuideFaq = { q: string; a: string };

export type GuideCluster = 'tracking' | 'rewards' | 'routine' | 'commercial';

export type Guide = {
  slug: string;
  title: string;
  h1: string;
  description: string;
  cluster: GuideCluster;
  published: string;
  updated: string;
  ogTitle: string;
  ogSubtitle: string;
  order: number;
  faqRender: 'manual' | 'auto';
  faq: GuideFaq[];
};

type GuideWithBody = Guide & { body: string };

/** Static raw MDX sources — one entry per file in content/guides/. */
const SOURCES: { slug: string; source: string }[] = [
  { slug: 'adhd-homework-guide', source: adhdHomeworkGuideSource },
  { slug: 'after-school-homework-routine', source: afterSchoolHomeworkRoutineSource },
  { slug: 'back-to-school-homework-routine', source: backToSchoolHomeworkRoutineSource },
  { slug: 'best-homework-apps-for-parents', source: bestHomeworkAppsForParentsSource },
  { slug: 'child-lies-about-homework', source: childLiesAboutHomeworkSource },
  { slug: 'child-missing-assignments', source: childMissingAssignmentsSource },
  { slug: 'child-refuses-to-do-homework', source: childRefusesToDoHomeworkSource },
  { slug: 'child-struggles-with-math-homework', source: childStrugglesWithMathHomeworkSource },
  { slug: 'chore-chart-vs-homework-chart', source: choreChartVsHomeworkChartSource },
  { slug: 'google-sheets-homework-tracker', source: googleSheetsHomeworkTrackerSource },
  { slug: 'homework-accommodations', source: homeworkAccommodationsSource },
  { slug: 'homework-assignment-tracker', source: homeworkAssignmentTrackerSource },
  { slug: 'homework-by-age', source: homeworkByAgeSource },
  { slug: 'homework-chart', source: homeworkChartSource },
  { slug: 'homework-contract', source: homeworkContractSource },
  { slug: 'homework-folder-system', source: homeworkFolderSystemSource },
  { slug: 'homework-independence', source: homeworkIndependenceSource },
  { slug: 'homework-meltdown', source: homeworkMeltdownSource },
  { slug: 'homework-reward-chart', source: homeworkRewardChartSource },
  { slug: 'homework-reward-system', source: homeworkRewardSystemSource },
  { slug: 'homework-routine-audit', source: homeworkRoutineAuditSource },
  { slug: 'homework-routine-working-parents', source: homeworkRoutineWorkingParentsSource },
  { slug: 'homework-station-ideas', source: homeworkStationIdeasSource },
  { slug: 'homework-tracker', source: homeworkTrackerSource },
  { slug: 'homework-tracker-for-parents', source: homeworkTrackerForParentsSource },
  { slug: 'homework-tracker-printable', source: homeworkTrackerPrintableSource },
  { slug: 'homework-tracker-template', source: homeworkTrackerTemplateSource },
  { slug: 'homework-two-households', source: homeworkTwoHouseholdsSource },
  { slug: 'homework-with-multiple-kids', source: homeworkWithMultipleKidsSource },
  { slug: 'how-much-homework-by-grade', source: howMuchHomeworkByGradeSource },
  { slug: 'how-to-motivate-child-homework', source: howToMotivateChildHomeworkSource },
  { slug: 'kindergarten-homework-routine', source: kindergartenHomeworkRoutineSource },
  { slug: 'long-term-project-planner', source: longTermProjectPlannerSource },
  { slug: 'makeup-homework', source: makeupHomeworkSource },
  { slug: 'new-semester-homework-reset', source: newSemesterHomeworkResetSource },
  { slug: 'new-semester-homework-schedule', source: newSemesterHomeworkScheduleSource },
  { slug: 'printable-homework-chart-vs-app', source: printableHomeworkChartVsAppSource },
  { slug: 'printable-reward-chart', source: printableRewardChartSource },
  { slug: 'reading-homework-routine', source: readingHomeworkRoutineSource },
  { slug: 'report-card-talk-rewards', source: reportCardTalkRewardsSource },
  { slug: 'reward-chart-for-kids', source: rewardChartForKidsSource },
  { slug: 'screen-time-rewards', source: screenTimeRewardsSource },
  { slug: 'second-semester-goals-for-kids', source: secondSemesterGoalsForKidsSource },
  { slug: 'summer-homework-plan', source: summerHomeworkPlanSource },
  { slug: 'token-economy-for-kids', source: tokenEconomyForKidsSource },
  { slug: 'track-child-homework', source: trackChildHomeworkSource },
  { slug: 'weekly-homework-planner', source: weeklyHomeworkPlannerSource },
  { slug: 'weekly-homework-schedule-template', source: weeklyHomeworkScheduleTemplateSource },
  { slug: 'weekly-homework-tracker', source: weeklyHomeworkTrackerSource },
  { slug: 'winter-break-homework', source: winterBreakHomeworkSource },
  { slug: 'writing-homework-struggle', source: writingHomeworkStruggleSource },
];

const CLUSTERS: GuideCluster[] = ['tracking', 'rewards', 'routine', 'commercial'];

/**
 * Frontmatter parsing mirrors scripts/build-guides-registry.mjs exactly
 * (same validation and defaults), so the registry content is identical to
 * what the old fresh-generated registry produced.
 */
function parseGuide(slug: string, source: string): GuideWithBody {
  const { data, content } = matter(source);
  const d = (data ?? {}) as Record<string, unknown>;
  const str = (k: string): string => {
    const v = d[k];
    if (typeof v !== 'string' || !v.trim()) {
      throw new Error(`content/guides/${slug}.mdx: frontmatter field "${k}" is required`);
    }
    return v;
  };
  const cluster = str('cluster');
  if (!CLUSTERS.includes(cluster as GuideCluster)) {
    throw new Error(`content/guides/${slug}.mdx: cluster must be ${CLUSTERS.join('|')}`);
  }
  const date = (k: string): string => {
    const v = str(k);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      throw new Error(`content/guides/${slug}.mdx: "${k}" must be YYYY-MM-DD`);
    }
    return v;
  };
  const faq: GuideFaq[] = Array.isArray(d.faq)
    ? (d.faq as Array<{ q?: unknown; a?: unknown }>).map((f) => {
        if (typeof f?.q !== 'string' || typeof f?.a !== 'string' || !f.q || !f.a) {
          throw new Error(`content/guides/${slug}.mdx: each faq item needs q and a strings`);
        }
        return { q: f.q, a: f.a };
      })
    : [];
  if (!content.trim()) {
    throw new Error(`content/guides/${slug}.mdx: body is empty`);
  }
  return {
    slug,
    title: str('title'),
    h1: str('h1'),
    description: str('description'),
    cluster: cluster as GuideCluster,
    published: date('published'),
    updated: date('updated'),
    ogTitle: typeof d.ogTitle === 'string' && d.ogTitle ? d.ogTitle : str('title'),
    ogSubtitle: typeof d.ogSubtitle === 'string' && d.ogSubtitle ? d.ogSubtitle : str('description'),
    order: typeof d.order === 'number' ? d.order : 1000,
    faqRender: d.faqRender === 'manual' ? 'manual' : 'auto',
    faq,
    body: content.trim(),
  };
}

// Sort exactly like scripts/build-guides-registry.mjs sorted its registry so
// GUIDES keeps the historical order (including the stable first-7 invariant
// in guides.test.ts).
const ALL_GUIDES: GuideWithBody[] = SOURCES.map(({ slug, source }) => parseGuide(slug, source)).sort(
  (a, b) => a.order - b.order || a.slug.localeCompare(b.slug),
);

export const GUIDES: Guide[] = ALL_GUIDES.map(({ body: _body, ...meta }) => meta);

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/** MDX body source for a guide (frontmatter stripped). */
export function guideBody(slug: string): string {
  const guide = ALL_GUIDES.find((g) => g.slug === slug);
  if (!guide) throw new Error(`guide not found: ${slug}`);
  return guide.body;
}
