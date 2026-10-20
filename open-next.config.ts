// open-next.config.ts
// staticAssetsIncrementalCache is REQUIRED for this fully-static site:
// it copies the build's prerendered pages (.open-next/cache) into the
// Workers static assets (cdn-cgi/_next_cache/<buildId>/...). Without it the
// worker finds no cached HTML for /guides/*, falls back to on-demand render,
// and runtime compileMDX (next-mdx-remote) fails in workerd → 500s.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
	incrementalCache: staticAssetsIncrementalCache,
});
