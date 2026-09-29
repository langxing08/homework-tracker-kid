import type { MetadataRoute } from 'next';

const PROD_ORIGIN = 'https://homework-kid.online';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: Array<[string, MetadataRoute.Sitemap[number]['changeFrequency']]> = [
    ['/', 'weekly'],
    ['/login', 'yearly'],
    ['/signup', 'yearly'],
    ['/privacy', 'yearly'],
    ['/terms', 'yearly'],
    ['/refunds', 'yearly'],
    ['/cookies', 'yearly'],
  ];
  return pages.map(([path, changeFrequency]) => ({
    url: `${PROD_ORIGIN}${path}`,
    lastModified: now,
    changeFrequency,
    priority: path === '/' ? 1 : 0.3,
  }));
}
