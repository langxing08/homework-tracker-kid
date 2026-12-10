import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
