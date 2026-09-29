import type { MetadataRoute } from 'next';

const PROD_ORIGIN = 'https://homework-kid.online';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/app/', '/child', '/api/', '/checkout'],
      },
    ],
    sitemap: `${PROD_ORIGIN}/sitemap.xml`,
    host: PROD_ORIGIN,
  };
}
