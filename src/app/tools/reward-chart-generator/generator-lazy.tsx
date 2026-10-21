'use client';

import dynamic from 'next/dynamic';

/**
 * The interactive generator is client-only and code-split: the marketing page
 * (title/og/FAQ/schema/content) stays a fully static server component and the
 * generator bundle (~15 KB gzip) only loads when this section renders.
 */
const RewardChartGenerator = dynamic(() => import('./generator'), {
  ssr: false,
  loading: () => (
    <div className="generator-loading no-print" role="status" aria-label="Loading the reward chart generator">
      <div className="generator-loading-bar" aria-hidden="true" />
      <p>Loading the chart generator…</p>
    </div>
  ),
});

export default function RewardChartGeneratorLazy() {
  return <RewardChartGenerator />;
}
