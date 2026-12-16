'use client';

import dynamic from 'next/dynamic';

/**
 * The interactive ADHD homework checklist generator is client-only and
 * code-split: the marketing page (title/og/FAQ/schema/content) stays a fully
 * static server component and the generator bundle only loads when this
 * section renders. Same pattern as the routine checklist generator.
 */
const AdhdHomeworkChecklistGenerator = dynamic(() => import('./generator'), {
  ssr: false,
  loading: () => (
    <div className="generator-loading no-print" role="status" aria-label="Loading the ADHD homework checklist generator">
      <div className="generator-loading-bar" aria-hidden="true" />
      <p>Loading the ADHD homework checklist generator…</p>
    </div>
  ),
});

export default function AdhdHomeworkChecklistGeneratorLazy() {
  return <AdhdHomeworkChecklistGenerator />;
}
