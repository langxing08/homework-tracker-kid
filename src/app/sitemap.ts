import type { MetadataRoute } from 'next';
import { GUIDES } from '@/lib/guides';

const PROD_ORIGIN = 'https://homework-kid.online';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: Array<[string, MetadataRoute.Sitemap[number]['changeFrequency']]> = [
    ['/', 'weekly'],
    ['/guides', 'weekly'],
    ['/tools', 'weekly'],
    ['/tools/reward-chart-generator', 'monthly'],
    ['/tools/homework-contract-generator', 'monthly'],
    ['/tools/routine-checklist-generator', 'monthly'],
    ['/login', 'yearly'],
    ['/signup', 'yearly'],
    ['/privacy', 'yearly'],
    ['/terms', 'yearly'],
    ['/refunds', 'yearly'],
    ['/cookies', 'yearly'],
  ];
  const staticPages = pages.map(([path, changeFrequency]) => ({
    url: `${PROD_ORIGIN}${path}`,
    lastModified: now,
    changeFrequency,
    priority: path === '/' ? 1 : path === '/guides' ? 0.8 : 0.3,
  }));
  const guidePages = GUIDES.map((g) => ({
    url: `${PROD_ORIGIN}/guides/${g.slug}`,
    lastModified: new Date(`${g.updated}T09:00:00Z`),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));
  return [...staticPages, ...guidePages];
}
