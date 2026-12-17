/**
 * Data-driven guide registry — static, generation-free implementation.
 *
 * A guide = one MDX file in content/guides/. Adding a file there means
 * adding one `?raw` import and one RAW_GUIDE_FILES entry below; a vitest
 * assertion in src/lib/guides.test.ts fails if the import list ever drifts
 * from the files on disk. Everything downstream — the /guides/<slug>
 * routes, the /guides hub cards, sitemap.ts, scripts/generate-og.mjs —
 * keys off GUIDES, so no other code changes.
 *
 * ── Why this replaces the old generated registry (root cause of the
 * /guides 500s) ──
 *
 * Until this change the registry data lived in a sibling module generated
 * by scripts/build-guides-registry.mjs from content/guides/*.mdx. That
 * module is a build artifact, not source: publishing paths that invoke
 * `next build` directly (opennextjs-cloudflare build/preview — exactly
 * what preview and production deployments execute) run no npm lifecycle
 * hooks, so they never regenerate it and bake in whatever committed copy
 * happens to exist. When that copy was stale the newest guide routes
 * 500ed; when it was absent the guides module itself failed to resolve.
 * Wiring the generator into more build hooks (chg_5c8996964b23427e8a3c)
 * was tried and the preview still returned 500 on /guides/homework-by-age,
 * /guides/homework-assignment-tracker and /guides/homework-chart, so the
 * generate-and-commit step is retired altogether:
 *
 * - every content/guides/*.mdx file is statically imported here as RAW
 *   TEXT (`?raw`). The packer inlines the text into the bundle: webpack
 *   via an asset/source rule in next.config.ts, Vite/vitest natively via
 *   its `?raw` suffix. No runtime fs, no runtime MDX compilation, no Node
 *   APIs on the request path — and no step that must run before
 *   `next build` for the guides to resolve.
 * - frontmatter + body are parsed once at module load with gray-matter
 *   (the same parser the old generator and the vitest pins use), so the
 *   committed MDX files are the single source of truth.
 * - package.json no longer invokes the generator in any script; the
 *   script file itself is kept for reference but is no longer part of any
 *   build flow.
 *
 * guide-view.tsx keeps rendering these bodies with its self-contained
 * workerd-safe renderer; see docs/shipsite/changes/guides-500-runtime-
 * root-cause.md for the earlier render-path write-up and
 * docs/shipsite/changes/guides-static-registry-fix.md for this change.
 */

import matter from 'gray-matter';

// Raw MDX sources (alphabetical by slug). `?raw` is native in Vite/vitest;
// on the Next.js webpack build the query is served by the asset/source
// rule in next.config.ts. There is intentionally no *.mdx?raw ambient
// declaration in this repo — hence the described ts-expect-error lines.
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import adhdHomeworkGuideRaw from '../../content/guides/adhd-homework-guide.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import afterSchoolHomeworkRoutineRaw from '../../content/guides/after-school-homework-routine.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import backToSchoolHomeworkRoutineRaw from '../../content/guides/back-to-school-homework-routine.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import bestHomeworkAppsForParentsRaw from '../../content/guides/best-homework-apps-for-parents.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import childLiesAboutHomeworkRaw from '../../content/guides/child-lies-about-homework.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import childMissingAssignmentsRaw from '../../content/guides/child-missing-assignments.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import childRefusesToDoHomeworkRaw from '../../content/guides/child-refuses-to-do-homework.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import childStrugglesWithMathHomeworkRaw from '../../content/guides/child-struggles-with-math-homework.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import choreChartVsHomeworkChartRaw from '../../content/guides/chore-chart-vs-homework-chart.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import googleSheetsHomeworkTrackerRaw from '../../content/guides/google-sheets-homework-tracker.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkAccommodationsRaw from '../../content/guides/homework-accommodations.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkAssignmentTrackerRaw from '../../content/guides/homework-assignment-tracker.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkByAgeRaw from '../../content/guides/homework-by-age.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkChartRaw from '../../content/guides/homework-chart.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkContractRaw from '../../content/guides/homework-contract.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkFolderSystemRaw from '../../content/guides/homework-folder-system.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkIndependenceRaw from '../../content/guides/homework-independence.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkMeltdownRaw from '../../content/guides/homework-meltdown.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkRewardChartRaw from '../../content/guides/homework-reward-chart.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkRewardSystemRaw from '../../content/guides/homework-reward-system.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkRoutineAuditRaw from '../../content/guides/homework-routine-audit.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkRoutineWorkingParentsRaw from '../../content/guides/homework-routine-working-parents.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkStationIdeasRaw from '../../content/guides/homework-station-ideas.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkTrackerForParentsRaw from '../../content/guides/homework-tracker-for-parents.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkTrackerPrintableRaw from '../../content/guides/homework-tracker-printable.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkTrackerTemplateRaw from '../../content/guides/homework-tracker-template.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkTrackerRaw from '../../content/guides/homework-tracker.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkTwoHouseholdsRaw from '../../content/guides/homework-two-households.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import homeworkWithMultipleKidsRaw from '../../content/guides/homework-with-multiple-kids.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import howMuchHomeworkByGradeRaw from '../../content/guides/how-much-homework-by-grade.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import howToMotivateChildHomeworkRaw from '../../content/guides/how-to-motivate-child-homework.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import kindergartenHomeworkRoutineRaw from '../../content/guides/kindergarten-homework-routine.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import longTermProjectPlannerRaw from '../../content/guides/long-term-project-planner.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import makeupHomeworkRaw from '../../content/guides/makeup-homework.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import newSemesterHomeworkResetRaw from '../../content/guides/new-semester-homework-reset.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import newSemesterHomeworkScheduleRaw from '../../content/guides/new-semester-homework-schedule.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import printableHomeworkChartVsAppRaw from '../../content/guides/printable-homework-chart-vs-app.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import printableRewardChartRaw from '../../content/guides/printable-reward-chart.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import readingHomeworkRoutineRaw from '../../content/guides/reading-homework-routine.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import reportCardTalkRewardsRaw from '../../content/guides/report-card-talk-rewards.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import rewardChartForKidsRaw from '../../content/guides/reward-chart-for-kids.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import screenTimeRewardsRaw from '../../content/guides/screen-time-rewards.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import secondSemesterGoalsForKidsRaw from '../../content/guides/second-semester-goals-for-kids.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import summerHomeworkPlanRaw from '../../content/guides/summer-homework-plan.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import tokenEconomyForKidsRaw from '../../content/guides/token-economy-for-kids.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import trackChildHomeworkRaw from '../../content/guides/track-child-homework.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import weeklyHomeworkPlannerRaw from '../../content/guides/weekly-homework-planner.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import weeklyHomeworkScheduleTemplateRaw from '../../content/guides/weekly-homework-schedule-template.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import weeklyHomeworkTrackerRaw from '../../content/guides/weekly-homework-tracker.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import winterBreakHomeworkRaw from '../../content/guides/winter-break-homework.mdx?raw';
// @ts-expect-error no ambient *.mdx?raw type: webpack asset/source rule (next.config.ts), Vite ?raw (vitest)
import writingHomeworkStruggleRaw from '../../content/guides/writing-homework-struggle.mdx?raw';

export type GuideCluster = 'tracking' | 'rewards' | 'routine' | 'commercial';

export type GuideFaq = { q: string; a: string };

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

type GuideRecord = Guide & { body: string };

/** slug -> raw MDX file text (frontmatter included). */
const RAW_GUIDE_FILES: Record<string, string> = {
  'adhd-homework-guide': adhdHomeworkGuideRaw,
  'after-school-homework-routine': afterSchoolHomeworkRoutineRaw,
  'back-to-school-homework-routine': backToSchoolHomeworkRoutineRaw,
  'best-homework-apps-for-parents': bestHomeworkAppsForParentsRaw,
  'child-lies-about-homework': childLiesAboutHomeworkRaw,
  'child-missing-assignments': childMissingAssignmentsRaw,
  'child-refuses-to-do-homework': childRefusesToDoHomeworkRaw,
  'child-struggles-with-math-homework': childStrugglesWithMathHomeworkRaw,
  'chore-chart-vs-homework-chart': choreChartVsHomeworkChartRaw,
  'google-sheets-homework-tracker': googleSheetsHomeworkTrackerRaw,
  'homework-accommodations': homeworkAccommodationsRaw,
  'homework-assignment-tracker': homeworkAssignmentTrackerRaw,
  'homework-by-age': homeworkByAgeRaw,
  'homework-chart': homeworkChartRaw,
  'homework-contract': homeworkContractRaw,
  'homework-folder-system': homeworkFolderSystemRaw,
  'homework-independence': homeworkIndependenceRaw,
  'homework-meltdown': homeworkMeltdownRaw,
  'homework-reward-chart': homeworkRewardChartRaw,
  'homework-reward-system': homeworkRewardSystemRaw,
  'homework-routine-audit': homeworkRoutineAuditRaw,
  'homework-routine-working-parents': homeworkRoutineWorkingParentsRaw,
  'homework-station-ideas': homeworkStationIdeasRaw,
  'homework-tracker-for-parents': homeworkTrackerForParentsRaw,
  'homework-tracker-printable': homeworkTrackerPrintableRaw,
  'homework-tracker-template': homeworkTrackerTemplateRaw,
  'homework-tracker': homeworkTrackerRaw,
  'homework-two-households': homeworkTwoHouseholdsRaw,
  'homework-with-multiple-kids': homeworkWithMultipleKidsRaw,
  'how-much-homework-by-grade': howMuchHomeworkByGradeRaw,
  'how-to-motivate-child-homework': howToMotivateChildHomeworkRaw,
  'kindergarten-homework-routine': kindergartenHomeworkRoutineRaw,
  'long-term-project-planner': longTermProjectPlannerRaw,
  'makeup-homework': makeupHomeworkRaw,
  'new-semester-homework-reset': newSemesterHomeworkResetRaw,
  'new-semester-homework-schedule': newSemesterHomeworkScheduleRaw,
  'printable-homework-chart-vs-app': printableHomeworkChartVsAppRaw,
  'printable-reward-chart': printableRewardChartRaw,
  'reading-homework-routine': readingHomeworkRoutineRaw,
  'report-card-talk-rewards': reportCardTalkRewardsRaw,
  'reward-chart-for-kids': rewardChartForKidsRaw,
  'screen-time-rewards': screenTimeRewardsRaw,
  'second-semester-goals-for-kids': secondSemesterGoalsForKidsRaw,
  'summer-homework-plan': summerHomeworkPlanRaw,
  'token-economy-for-kids': tokenEconomyForKidsRaw,
  'track-child-homework': trackChildHomeworkRaw,
  'weekly-homework-planner': weeklyHomeworkPlannerRaw,
  'weekly-homework-schedule-template': weeklyHomeworkScheduleTemplateRaw,
  'weekly-homework-tracker': weeklyHomeworkTrackerRaw,
  'winter-break-homework': winterBreakHomeworkRaw,
  'writing-homework-struggle': writingHomeworkStruggleRaw,
};

const CLUSTERS: GuideCluster[] = ['tracking', 'rewards', 'routine', 'commercial'];

/**
 * Parse one MDX file into its registry record. Mirrors the validation the
 * old generator applied, so malformed frontmatter still fails loudly —
 * but now at import time from committed source, never from a generated
 * artifact.
 */
function parseGuide(slug: string, raw: string): GuideRecord {
  const { data, content } = matter(raw);
  const d = (data ?? {}) as Record<string, unknown>;
  const str = (k: string): string => {
    const v = d[k];
    if (typeof v !== 'string' || !v.trim()) {
      throw new Error(`content/guides/${slug}.mdx: frontmatter field "${k}" is required`);
    }
    return v;
  };
  const cluster = str('cluster') as GuideCluster;
  if (!CLUSTERS.includes(cluster)) {
    throw new Error(`content/guides/${slug}.mdx: cluster must be ${CLUSTERS.join('|')}`);
  }
  const date = (k: string): string => {
    const v = str(k);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      throw new Error(`content/guides/${slug}.mdx: "${k}" must be YYYY-MM-DD`);
    }
    return v;
  };
  if (!content.trim()) throw new Error(`content/guides/${slug}.mdx: body is empty`);
  const faq = Array.isArray(d.faq) ? (d.faq as GuideFaq[]).map((f) => ({ q: f.q, a: f.a })) : [];
  return {
    slug,
    title: str('title'),
    h1: str('h1'),
    description: str('description'),
    cluster,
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

// Same ordering the registry generator used, so GUIDES keeps its
// historical order (and the stable first-7 invariant pinned in
// guides.test.ts).
const GUIDES_RECORDS: GuideRecord[] = Object.entries(RAW_GUIDE_FILES)
  .map(([slug, raw]) => parseGuide(slug, raw))
  .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

export const GUIDES: Guide[] = GUIDES_RECORDS.map(({ body: _body, ...meta }) => meta);

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/** MDX body source for a guide (frontmatter stripped). */
export function guideBody(slug: string): string {
  const guide = GUIDES_RECORDS.find((g) => g.slug === slug);
  if (!guide) throw new Error(`guide not found: ${slug}`);
  return guide.body;
}
