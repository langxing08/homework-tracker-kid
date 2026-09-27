#!/usr/bin/env bash
# Deploy to the fixed PREVIEW URL (staging-homework-tracker-for-kids.dennis-donght.workers.dev).
# Production (homework-kid.online) is untouched. Promote to production only with: npm run deploy
#
# NOTE: run from repo root (npm run deploy:preview). opennextjs-cloudflare build must run in
# the project directory where open-next.config.ts lives.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a && . /root/.hermes/profiles/moshu/.env && set +a
npx opennextjs-cloudflare build
npx wrangler versions upload --message "${1:-preview}" --preview-alias staging
echo
echo "Preview: https://staging-homework-tracker-for-kids.dennis-donght.workers.dev"
echo "Promote to production later with: npm run deploy"
