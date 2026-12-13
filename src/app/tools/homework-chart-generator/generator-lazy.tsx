'use client';

import dynamic from 'next/dynamic';

// Client-only, like the site's other tool generators: the chart is generated
// in the browser and nothing is stored or sent anywhere.
const HomeworkChartGenerator = dynamic(() => import('./generator'), {
  ssr: false,
  loading: () => (
    <div className="generator" id="generator">
      <p className="muted" style={{ padding: '24px 4px', fontSize: 14 }}>
        Loading the homework chart generator…
      </p>
    </div>
  ),
});

export default function HomeworkChartGeneratorLazy() {
  return <HomeworkChartGenerator />;
}
