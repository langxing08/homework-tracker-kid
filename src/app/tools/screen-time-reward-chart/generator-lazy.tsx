'use client';

import dynamic from 'next/dynamic';

/**
 * Client-only, following the site's generator pattern (see
 * ../reward-chart-generator/generator-lazy.tsx): the chart is generated in the
 * browser and nothing is stored or sent anywhere.
 */
const ScreenTimeRewardChartGenerator = dynamic(() => import('./generator'), {
  ssr: false,
  loading: () => (
    <div
      className="generator-loading no-print"
      role="status"
      aria-label="Loading the screen time reward chart generator"
    >
      <div className="generator-loading-bar" aria-hidden="true" />
      <p>Loading the screen time reward chart generator…</p>
    </div>
  ),
});

export default function ScreenTimeRewardChartGeneratorLazy() {
  return <ScreenTimeRewardChartGenerator />;
}
