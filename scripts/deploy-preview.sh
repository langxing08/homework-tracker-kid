#!/usr/bin/env bash
# Deploy to the fixed PREVIEW URL (staging-homework-tracker-for-kids.dennis-donght.workers.dev).
# Production (homework-kid.online) is untouched. Promote to production only with: npm run deploy
#
# NOTE: run from repo root (npm run deploy:preview). opennextjs-cloudflare build must run in
# the project directory where open-next.config.ts lives.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a && . /root/.hermes/profiles/moshu/.env && set +a
# Content pipeline: bake the guide registry (workers can't read content/ at
# runtime) and generate og images for any guide missing one. Never blocks deploy.
node scripts/build-guides-registry.mjs
node scripts/generate-og.mjs || echo "WARN: og image generation skipped"
# Next 15.5 is past the 2-year support window; pin the escape hatch until the
# project upgrades Next. Applies to every npx resolution of opennextjs-cloudflare.
npx opennextjs-cloudflare build --dangerouslyUseUnsupportedNextVersion
# opennextjs-cloudflare upload (NOT raw `wrangler versions upload`) runs
# populateCache first, which copies .open-next/cache → assets/cdn-cgi/_next_cache
# so prerendered HTML is actually served. Unrecognized flags pass through to
# `wrangler versions upload`.
npx opennextjs-cloudflare upload --message "${1:-preview}" --preview-alias staging
# Post-deploy index health check (batch 4): every sitemap URL must return 200
# on the preview origin and the IndexNow key file must be served correctly.
# Runs automatically after every preview deploy — failures gate the script.
node scripts/index-check.mjs --origin "https://staging-homework-tracker-for-kids.dennis-donght.workers.dev"
# IndexNow: submit new/changed URLs. OFF by default — enable for a preview
# validation run with: INDEXNOW=1 npm run deploy:preview
# Production uses the same script against the prod origin (see DEPLOY.md).
if [ "${INDEXNOW:-0}" = "1" ]; then
  node scripts/indexnow-submit.mjs --origin "https://staging-homework-tracker-for-kids.dennis-donght.workers.dev" || echo "WARN: indexnow submission failed"
fi
echo
echo "Preview: https://staging-homework-tracker-for-kids.dennis-donght.workers.dev"
echo "Promote to production later with: npm run deploy"
