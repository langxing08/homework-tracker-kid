import type { Metadata } from 'next';
import { guideMetadata, GuideArticle, articleJsonLd } from '../guide-template';
import { guideBySlug } from '@/lib/guides';
import { GuideContent, FAQS } from './content';

const guide = guideBySlug('track-child-homework')!;

export const metadata: Metadata = guideMetadata(guide);

export default function Page() {
  return (
    <GuideArticle guide={guide}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(guide, FAQS)) }} />
      <GuideContent />
    </GuideArticle>
  );
}
