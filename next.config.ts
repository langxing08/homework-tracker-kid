import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Guides content (content/guides/*.mdx) is statically imported as raw
  // strings from src/lib/guides.ts, so it ships inside the server bundle —
  // the Cloudflare worker cannot read the repo's content/ directory at
  // runtime, and there is no build-time registry generation anymore.
  // asset/source makes webpack export each imported .mdx file as a UTF-8
  // string; vitest resolves the same imports natively via the `?raw` suffix.
  webpack(config) {
    config.module.rules.push({
      test: /\.mdx(\?.*)?$/,
      type: 'asset/source',
    });
    return config;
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
