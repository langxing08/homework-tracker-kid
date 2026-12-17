import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  webpack: (config) => {
    // src/lib/guides.ts imports content/guides/*.mdx as raw text with the
    // `?raw` query, so the guide registry ships inside the bundle with no
    // build-time generation step. Vite (vitest) supports `?raw` natively;
    // this rule teaches webpack the same trick.
    config.module.rules.push({
      test: /\.mdx$/,
      resourceQuery: /raw/,
      type: 'asset/source',
    });
    return config;
  },
  async redirects() {
    return [
      // The new-semester schedule guide was merged into the weekly template
      // page; send its old URL (and any inbound links) there permanently.
      {
        source: '/guides/new-semester-homework-schedule',
        destination: '/guides/weekly-homework-schedule-template',
        permanent: true,
      },
      // The "-template" variant of the old semester schedule URL is not
      // covered by the exact-match redirect above (no page claims it since
      // the merge), so it still 404s — redirect its indexed traffic too.
      {
        source: '/guides/new-semester-homework-schedule-template',
        destination: '/guides/weekly-homework-schedule-template',
        permanent: true,
      },
      // The back-to-school routine guide was merged into the weekly tracker
      // page: its page.tsx and registry entry are gone, so nothing claims
      // the old URL — redirect its indexed traffic there permanently.
      {
        source: '/guides/back-to-school-homework-routine',
        destination: '/guides/weekly-homework-tracker',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Public event URL stays /api/_site/events (see src/lib/site-events.ts).
        // Underscore-prefixed App Router folders are private and never routable,
        // so the handler lives at /api/site-events and is rewritten here.
        { source: '/api/_site/events', destination: '/api/site-events' },
      ],
    };
  },
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
