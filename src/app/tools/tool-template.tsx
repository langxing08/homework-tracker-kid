import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';

const ORIGIN = 'https://homework-kid.online';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="brand">Homework Tracker</div>
          <p><small>Homework Tracker helps parents organize schoolwork, track progress, and manage parent-set rewards in one parent workspace.</small></p>
        </div>
        <div className="footer-links">
          <a href="mailto:support@homework-kid.online">Support</a>
          <Link href="/guides">Guides</Link>
          <Link href="/tools">Free tools</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/refunds">Refunds</Link>
          <Link href="/cookies">Cookies</Link>
        </div>
      </div>
    </footer>
  );
}

export function toolJsonLd(opts: {
  path: string;
  name: string;
  description: string;
  faqs: [string, string][];
  /** Optional on-page method steps, mirrored as HowTo schema (batch 7 工程件). */
  howToName?: string;
  steps?: [string, string][];
}): object {
  const graph: object[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN },
        { '@type': 'ListItem', position: 2, name: 'Free Tools', item: `${ORIGIN}/tools` },
        { '@type': 'ListItem', position: 3, name: opts.name, item: `${ORIGIN}${opts.path}` },
      ],
    },
    {
      '@type': 'WebApplication',
      name: opts.name,
      url: `${ORIGIN}${opts.path}`,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web browser',
      description: opts.description,
      inLanguage: 'en',
      offers: { '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'USD', description: 'Free, no account required' },
    },
  ];
  if (opts.steps?.length) {
    graph.push({
      '@type': 'HowTo',
      name: opts.howToName ?? `How to use the ${opts.name}`,
      description: opts.description,
      inLanguage: 'en',
      step: opts.steps.map(([name, text], i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name,
        text,
      })),
    });
  }
  graph.push({
    '@type': 'FAQPage',
    mainEntity: opts.faqs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  });
  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function toolMetadata(opts: {
  path: string;
  title: string;
  description: string;
  ogImage: string;
}): Metadata {
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      type: 'website',
      siteName: 'Homework Tracker',
      title: opts.title,
      description: opts.description,
      url: opts.path,
      images: [{ url: opts.ogImage, width: 1200, height: 630, alt: opts.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: opts.title,
      description: opts.description,
      images: [opts.ogImage],
    },
  };
}

export function ToolPage(opts: {
  h1: string;
  intro: string;
  jsonLd: object;
  generator: ReactNode;
  children?: ReactNode;
}) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(opts.jsonLd) }} />
      <SiteHeader />
      <main id="main" className="tool-main">
        <header className="tool-hero">
          <div className="container">
            <nav className="tool-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/tools">Free tools</Link>{' '}
              <span aria-hidden="true">/</span> <span aria-current="page">{opts.h1}</span>
            </nav>
            <h1>{opts.h1}</h1>
            <p className="tool-intro">{opts.intro}</p>
            <p className="tool-trust">Free · No account or email needed · Prints on one page</p>
          </div>
        </header>
        {opts.generator}
        <div className="container tool-body">{opts.children}</div>
      </main>
      <Footer />
    </>
  );
}

export function ToolFaq({ faqs }: { faqs: [string, string][] }) {
  return (
    <section className="section section-alt">
      <div className="container">
        <div className="section-heading">
          <h2>Frequently asked questions</h2>
        </div>
        <div className="faq">
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
