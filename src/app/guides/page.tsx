import type { Metadata } from 'next';
import Link from 'next/link';
import { GuidesIndex, guidesMetadata } from './guides-content';

export const metadata: Metadata = guidesMetadata();

/**
 * Growth internal links (strat-2026-12-17-e3441411, -892f73bf,
 * -fae89149): exact-anchor links from the indexed /guides hub to the
 * homework chart tool, the refusal guide, and the printable-vs-app
 * comparison. Rendered after GuidesIndex so the hub component and its
 * test-pinned group data stay untouched.
 */
export default function GuidesPage() {
  return (
    <>
      <GuidesIndex />
      <footer className="legal">
        <article>
          <p className="muted" style={{ marginTop: 18 }}>
            Popular next steps: set up the week in the{' '}
            <Link href="/tools/homework-chart-generator">homework chart generator</Link>, see what to try when
            your{' '}
            <Link href="/guides/child-refuses-to-do-homework">child refuses to do homework</Link>, and how a{' '}
            <Link href="/guides/printable-homework-chart-vs-app">printable homework chart</Link> compares with
            the apps. If both sides need to sign the deal, the{' '}
            <Link href="/guides/homework-contract-template">homework contract template</Link> lays out every
            clause on one printable page.
          </p>
        </article>
      </footer>
    </>
  );
}
