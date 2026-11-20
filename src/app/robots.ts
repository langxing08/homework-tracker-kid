import type { MetadataRoute } from 'next';

const PROD_ORIGIN = 'https://homework-kid.online';

export default function robots(): MetadataRoute.Robots {
  const disallow = ['/app/', '/child', '/api/', '/checkout'];
  const aiCrawlers = ['GPTBot', 'ClaudeBot', 'Claude-Web', 'PerplexityBot', 'Google-Extended', 'CCBot'];
  return {
    rules: [
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: '/', disallow })),
      {
        userAgent: '*',
        allow: '/',
        disallow,
      },
    ],
    sitemap: `${PROD_ORIGIN}/sitemap.xml`,
    host: PROD_ORIGIN,
  };
}
