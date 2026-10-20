import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { GUIDES, type Guide } from '@/lib/guides';

const ORIGIN = 'https://homework-kid.online';

export function guideMetadata(guide: Guide): Metadata {
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: 'article',
      siteName: 'Homework Tracker',
      title: guide.title,
      description: guide.description,
      url: `/guides/${guide.slug}`,
      publishedTime: `${guide.published}T09:00:00Z`,
      modifiedTime: `${guide.updated}T09:00:00Z`,
      images: [{ url: `/og/${guide.slug}.png`, width: 1200, height: 630, alt: guide.h1 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.title,
      description: guide.description,
      images: [`/og/${guide.slug}.png`],
    },
  };
}

export function articleJsonLd(guide: Guide, faqs?: [string, string][]): object {
  const graph: object[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
        { '@type': 'ListItem', position: 3, name: guide.h1, item: `${ORIGIN}/guides/${guide.slug}` },
      ],
    },
    {
      '@type': 'Article',
      headline: guide.h1,
      description: guide.description,
      datePublished: `${guide.published}T09:00:00Z`,
      dateModified: `${guide.updated}T09:00:00Z`,
      inLanguage: 'en',
      author: { '@type': 'Organization', name: 'Homework Tracker', url: ORIGIN },
      publisher: { '@type': 'Organization', name: 'Homework Tracker', url: ORIGIN },
      mainEntityOfPage: `${ORIGIN}/guides/${guide.slug}`,
    },
  ];
  if (faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Related guides from other clusters (for the footer of each article). */
export function relatedGuides(current: Guide): Guide[] {
  return GUIDES.filter((g) => g.slug !== current.slug && g.cluster !== current.cluster).slice(0, 3);
}

export function GuideArticle({ guide, children }: { guide: Guide; children?: ReactNode }) {
  const related = relatedGuides(guide);
  const faqs = guide.faq.map((f) => [f.q, f.a] as [string, string]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(guide, faqs)) }} />
      <header className="site-header">
        <div className="container nav">
          <Link className="brand" href="/">Homework Tracker</Link>
          <Link className="btn btn-outline" href="/guides">All guides</Link>
        </div>
      </header>
      <main className="legal">
        <article>
          <p className="kicker">Guide</p>
          <h1>{guide.h1}</h1>
          <p className="muted">Updated {guide.updated} · {Math.max(3, Math.round((Date.now() - Date.parse(guide.published)) / 86400000))} min read</p>
          {children}
          {related.length > 0 && (
            <section>
              <h2>Keep reading</h2>
              <ul>
                {related.map((g) => (
                  <li key={g.slug}><Link href={`/guides/${g.slug}`}>{g.h1}</Link></li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </main>
    </>
  );
}
