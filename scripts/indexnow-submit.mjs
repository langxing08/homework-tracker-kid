#!/usr/bin/env node
/**
 * IndexNow submission (Bing/Yandex/Seznam/Naver via api.indexnow.org).
 * Submits new or changed URLs only (delta vs .indexnow-state.json, gitignored).
 *
 * Key file is served at /<key>.txt by src/app/8e66...txt/route.ts — the key
 * below must match that file name (IndexNow host ownership proof).
 *
 * Usage:
 *   node scripts/indexnow-submit.mjs                                    # production origin, delta
 *   node scripts/indexnow-submit.mjs --origin https://staging-...       # other host (e.g. preview validation)
 *   node scripts/indexnow-submit.mjs --all                              # ignore state, submit everything
 *   node scripts/indexnow-submit.mjs --dry-run                          # print payload, no HTTP call
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const KEY = '8e663dd637a6428b7bfbafa89ed51fdc';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STATE = path.join(ROOT, '.indexnow-state.json');

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const ORIGIN = val('--origin', 'https://homework-kid.online');
const DRY = flag('--dry-run');
const ALL = flag('--all');

// URL set mirrors sitemap.ts: static pages + every guide in content/guides
function urlSet() {
  const urls = new Map();
  for (const p of ['/', '/guides', '/tools', '/tools/reward-chart-generator', '/tools/homework-contract-generator', '/tools/routine-checklist-generator', '/login', '/signup', '/privacy', '/terms', '/refunds', '/cookies']) {
    urls.set(p, new Date().toISOString().slice(0, 10));
  }
  const dir = path.join(ROOT, 'content', 'guides');
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.mdx'))) {
    const { data } = matter(readFileSync(path.join(dir, f), 'utf8'));
    urls.set(`/guides/${f.replace(/\.mdx$/, '')}`, String(data.updated || data.published || ''));
  }
  return urls;
}

const urls = urlSet();
let state = {};
if (existsSync(STATE) && !ALL) {
  try { state = JSON.parse(readFileSync(STATE, 'utf8')); } catch { state = {}; }
}

const toSubmit = [...urls.entries()]
  .filter(([p, lastmod]) => state[`${ORIGIN}${p}`] !== lastmod)
  .map(([p]) => `${ORIGIN}${p}`);

if (!toSubmit.length) {
  console.log(`indexnow: nothing new or changed for ${ORIGIN} (${urls.size} urls checked)`);
  process.exit(0);
}

const payload = {
  host: new URL(ORIGIN).host,
  key: KEY,
  keyLocation: `${ORIGIN}/${KEY}.txt`,
  urlList: toSubmit,
};

console.log(`indexnow: submitting ${toSubmit.length}/${urls.size} urls to ${new URL(ORIGIN).host}`);
if (DRY) {
  console.log(JSON.stringify(payload, null, 1));
  process.exit(0);
}

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});
console.log(`indexnow: HTTP ${res.status} ${res.statusText}${res.status === 200 ? ' (accepted)' : ''}`);
if (res.body) { const t = await res.text(); if (t) console.log(t.slice(0, 200)); }
if (res.ok) {
  for (const p of toSubmit) state[p] = urls.get(new URL(p).pathname) ?? '';
  writeFileSync(STATE, JSON.stringify(state, null, 1));
  console.log(`indexnow: state saved (${Object.keys(state).length} urls tracked)`);
} else {
  process.exit(1);
}
