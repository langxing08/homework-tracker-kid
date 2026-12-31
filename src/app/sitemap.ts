import type { MetadataRoute } from 'next';
import { GUIDES } from '@/lib/guides';

const PROD_ORIGIN = 'https://homework-kid.online';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: Array<[string, MetadataRoute.Sitemap[number]['changeFrequency']]> = [
    ['/', 'weekly'],
    ['/guides', 'weekly'],
    ['/guides/homework-contract', 'monthly'],
    ['/tools', 'weekly'],
    ['/tools/reward-chart-generator', 'monthly'],
    ['/tools/homework-contract-generator', 'monthly'],
    ['/tools/routine-checklist-generator', 'monthly'],
    ['/tools/adhd-homework-checklist', 'monthly'],
    ['/tools/online-homework-tracker', 'monthly'],
    ['/tools/homework-chart-generator', 'monthly'],
    ['/tools/screen-time-reward-chart', 'monthly'],
    ['/login', 'yearly'],
    ['/signup', 'yearly'],
    ['/privacy', 'yearly'],
    ['/terms', 'yearly'],
    ['/refunds', 'yearly'],
    ['/cookies', 'yearly'],
  ];
  // Content change dates for pages whose copy was actually edited — a fixed
  // source constant, never derived from build time. Pages without an entry
  // keep the build-time timestamp.
  const CONTENT_DATES: Record<string, string> = {
    '/guides/homework-contract': '2026-12-31',
    '/tools/reward-chart-generator': '2026-11-30',
  };
  const staticPages = pages.map(([path, changeFrequency]) => ({
    url: `${PROD_ORIGIN}${path}`,
    lastModified: CONTENT_DATES[path] ? new Date(`${CONTENT_DATES[path]}T09:00:00Z`) : now,
    changeFrequency,
    priority: path === '/' ? 1 : path === '/guides' ? 0.8 : path === '/guides/homework-contract' ? 0.7 : 0.3,
  }));
  const guidePages = GUIDES.map((g) => ({
    url: `${PROD_ORIGIN}/guides/${g.slug}`,
    lastModified: new Date(`${g.updated}T09:00:00Z`),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));
  return [...staticPages, ...guidePages];
}
