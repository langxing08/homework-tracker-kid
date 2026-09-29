import type { Metadata } from 'next';
import { GuidesIndex, guidesMetadata } from './guides-content';

export const metadata: Metadata = guidesMetadata();

export default function GuidesPage() {
  return <GuidesIndex />;
}
