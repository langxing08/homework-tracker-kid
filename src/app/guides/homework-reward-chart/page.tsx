import type { Metadata } from 'next';
import { guideMetadata, GuideArticle } from '../guide-template';
import { guideBySlug } from '@/lib/guides';
import { RewardChartContent } from './content';

const guide = guideBySlug('homework-reward-chart')!;

export const metadata: Metadata = guideMetadata(guide);

export default function Page() {
  return (
    <GuideArticle guide={guide}>
      <RewardChartContent />
    </GuideArticle>
  );
}
