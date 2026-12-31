// Body comes from content/guides/homework-contract-template.mdx through the
// guide registry (GuideView). The cross-links in the footer below are
// hand-maintained in this wrapper: they point to the concept guide and to the
// generator that fills this template in.
import type { Metadata } from 'next';
import Link from 'next/link';
import { GuideView, guideViewMetadata } from '../guide-view';

const slug = 'homework-contract-template';

export const metadata: Metadata = guideViewMetadata(slug);

export default function Page() {
  return (
    <>
      <GuideView slug={slug} />
      <footer className="legal">
        <article>
          <p>
            Just exploring the idea? The{' '}
            <Link href="/guides/homework-contract">what is a homework contract</Link> guide explains what a
            homework contract is and how to draft one with your child, and the{' '}
            <Link href="/tools/homework-contract-generator">homework contract generator</Link> fills this
            template in for you in the browser and prints it on one page.
          </p>
        </article>
      </footer>
    </>
  );
}
