#!/usr/bin/env node
/**
 * Post-deploy index health check (batch 4 工程件).
 *
 * What it verifies, against one origin:
 *   1. /sitemap.xml is reachable and non-empty
 *   2. EVERY sitemap URL returns HTTP 200 (paths are tested on the given
 *      origin, so a preview deploy can be checked even though the sitemap
 *      <loc> values always point at production)
 *   3. The IndexNow key file is served at /<KEY>.txt with exactly the key
 *      body (host ownership proof for api.indexnow.org)
 *   4. Reports the local IndexNow submission state: how many of this
 *      origin's URLs were already submitted (.indexnow-state.json) and
 *      when the file was last touched
 *
 * Exits 1 on any hard failure (sitemap unreachable, non-200 URL, bad key
 * file) so it can gate `npm run deploy:preview` / `npm run deploy`.
 *
 * Usage:
 *   node scripts/index-check.mjs                                    # production origin
 *   node scripts/index-check.mjs --origin https://staging-...        # preview origin
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KEY = '8e663dd637a6428b7bfbafa89ed51fdc';
const KEY_PATH = `/${KEY}.txt`;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STATE = path.join(ROOT, '.indexnow-state.json');

const args = process.argv.slice(2);
const val = (n, d) => {
  const i = args.indexOf(n);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};
const ORIGIN = val('--origin', 'https://homework-kid.online').replace(/\/+$/, '');
const TIMEOUT_MS = 20_000;
const CONCURRENCY = 8;

const failures = [];
const fetchOk = async (url) => {
  const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS) });
  return res;
};

// ---- 1 + 2: sitemap + every URL -------------------------------------------
let smRes;
try {
  smRes = await fetchOk(`${ORIGIN}/sitemap.xml`);
} catch (e) {
  console.error(`index-check: FAIL sitemap.xml unreachable on ${ORIGIN}: ${e.message}`);
  process.exit(1);
}
if (!smRes.ok) {
  console.error(`index-check: FAIL sitemap.xml returned HTTP ${smRes.status} on ${ORIGIN}`);
  process.exit(1);
}
const smBody = await smRes.text();
const locs = [...smBody.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
if (!locs.length) {
  console.error(`index-check: FAIL sitemap.xml on ${ORIGIN} contains no <loc> URLs`);
  process.exit(1);
}
console.log(`index-check: sitemap OK — ${locs.length} URLs (${ORIGIN}/sitemap.xml)`);

const paths = locs.map((l) => {
  try {
    return new URL(l).pathname;
  } catch {
    failures.push(`sitemap loc not a valid URL: ${l}`);
    return null;
  }
});

const results = [];
const queue = [...paths];
async function worker() {
  for (;;) {
    const p = queue.shift();
    if (p === undefined) return;
    let status = 0;
    let err = '';
    try {
      const res = await fetchOk(`${ORIGIN}${p}`);
      status = res.status;
      if (status !== 200) failures.push(`${p} → HTTP ${status}`);
    } catch (e) {
      err = e.name === 'TimeoutError' ? 'timeout' : e.message;
      failures.push(`${p} → ${err}`);
    }
    results.push({ p, status, err });
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

const okCount = results.filter((r) => r.status === 200).length;
console.log(`index-check: URLs ${okCount}/${results.length} returned HTTP 200 on ${ORIGIN}`);
for (const f of failures) console.error(`index-check:   FAIL ${f}`);

// ---- 3: IndexNow key file ---------------------------------------------------
let keyOk = false;
try {
  const keyRes = await fetchOk(`${ORIGIN}${KEY_PATH}`);
  const keyBody = keyRes.ok ? (await keyRes.text()).trim() : '';
  keyOk = keyRes.status === 200 && keyBody === KEY;
  if (keyOk) console.log(`index-check: IndexNow key file OK (${KEY_PATH} → 200, body matches key)`);
  else failures.push(`IndexNow key file ${KEY_PATH} → HTTP ${keyRes.status}, body ${keyOk ? 'matches' : 'MISMATCH'}`);
} catch (e) {
  failures.push(`IndexNow key file ${KEY_PATH} unreachable: ${e.message}`);
}

// ---- 4: local submission state (informational) ------------------------------
if (existsSync(STATE)) {
  try {
    const state = JSON.parse(readFileSync(STATE, 'utf8'));
    const submitted = Object.keys(state).filter((k) => k.startsWith(ORIGIN)).length;
    const mtime = statSync(STATE).mtime.toISOString().slice(0, 19).replace('T', ' ');
    console.log(`index-check: IndexNow state — ${submitted}/${locs.length} of this origin's URLs submitted (state file ${mtime} UTC)`);
    const notSubmitted = results.length - submitted;
    if (notSubmitted > 0) {
      console.log(`index-check:   note: ${notSubmitted} URL(s) not yet in submission state (run scripts/indexnow-submit.mjs when promoting)`);
    }
  } catch {
    console.log('index-check: IndexNow state — state file present but unreadable (informational only)');
  }
} else {
  console.log('index-check: IndexNow state — no local state file yet (informational only)');
}

// ---- verdict ----------------------------------------------------------------
if (failures.length) {
  console.error(`index-check: FAIL — ${failures.length} problem(s) on ${ORIGIN}`);
  process.exit(1);
}
console.log(`index-check: PASS — sitemap ${locs.length} URLs all 200, IndexNow key file served correctly`);
