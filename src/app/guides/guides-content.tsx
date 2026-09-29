import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { GUIDES, type Guide } from '@/lib/guides';

export function guidesMetadata(): Metadata {
  return {
    title: 'Homework Guides for Parents — Homework Tracker',
    description: 'Practical guides for parents: track homework without nagging, build reward systems that last, and set after-school routines that stick. Written for families with elementary kids.',
    alternates: { canonical: '/guides' },
  };
}

const CLUSTER_LABEL: Record<Guide['cluster'], string> = {
  tracking: 'Tracking',
  rewards: 'Rewards',
  routine: 'Routines',
  commercial: 'Comparisons',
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
          <p className="muted">Practical, tested approaches to tracking schoolwork, motivating kids, and building routines that survive October.</p>
          <div className="guides-list">
            {GUIDES.map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="guide-card">
                <span className="kicker">{CLUSTER_LABEL[g.cluster]}</span>
                <h2>{g.h1}</h2>
                <p className="muted">{g.description}</p>
              </Link>
            ))}
          </div>
        </article>
      </main>
    </>
  );
}
