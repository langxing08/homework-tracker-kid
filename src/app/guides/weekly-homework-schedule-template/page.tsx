import type { Metadata } from 'next';
import { guideMetadata, GuideArticle, articleJsonLd } from '../guide-template';
import { guideBySlug } from '@/lib/guides';
import { GuideContent, FAQS } from './content';

const slug = 'weekly-homework-schedule-template';

export function generateStaticParams() { return [{ slug }]; }

export const metadata: Metadata = guideMetadata(guideBySlug(slug)!);

export default function Page() {
  const guide = guideBySlug(slug)!;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(guide, FAQS)) }} />
      <GuideArticle guide={guide}>
        <GuideContent />
      </GuideArticle>
    </>
  );
}
