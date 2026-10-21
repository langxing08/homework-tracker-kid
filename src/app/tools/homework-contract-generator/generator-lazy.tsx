'use client';

import dynamic from 'next/dynamic';

/** Client-only, code-split contract wizard — page shell stays a static server component. */
const ContractGenerator = dynamic(() => import('./generator'), {
  ssr: false,
  loading: () => (
    <div className="generator-loading no-print" role="status" aria-label="Loading the contract generator">
      <div className="generator-loading-bar" aria-hidden="true" />
      <p>Loading the contract generator…</p>
    </div>
  ),
});

export default function ContractGeneratorLazy() {
  return <ContractGenerator />;
}
