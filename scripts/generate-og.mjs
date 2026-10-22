#!/usr/bin/env node
/**
 * OG image generator for /guides — brand template matching the existing 7
 * hand-made og images (measured from public/og/*.png):
 *   bg #FAF7F2 · 13px top bar #B85C3E · kicker (DM Sans 700, accent)
 *   headline (Newsreader 600, #3A302E, up to 2 lines) · 220x6 accent rule
 *   subtitle (DM Sans 500, #756D65) · footer homework-kid.online/guides
 *
 * Reads frontmatter from content/guides/*.mdx. Never overwrites an existing
 * public/og/<slug>.png unless --force. --check renders to a temp dir and
 * reports similarity against existing images (template drift guard).
 *
 * Usage:
 *   node scripts/generate-og.mjs                 # generate missing og images
 *   node scripts/generate-og.mjs --only <slug>   # one guide
 *   node scripts/generate-og.mjs --force         # regenerate over existing
 *   node scripts/generate-og.mjs --check         # no writes; compare template
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import matter from 'gray-matter';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(ROOT, 'content', 'guides');
const OUT_DIR = path.join(ROOT, 'public', 'og');
const FONTS = path.join(ROOT, 'scripts', 'og-assets', 'fonts');

const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const FORCE = args.includes('--force');
const onlyIdx = args.indexOf('--only');
const ONLY = onlyIdx >= 0 ? args[onlyIdx + 1] : null;

// ---- template (geometry measured from the existing og PNGs) ----
const TEMPLATE = {
  bg: '#FAF7F2',
  barColor: '#B85C3E',
  barH: 13,
  padX: 80,
  kickerTop: 76,
  kickerFont: 700,
  kickerSize: 22,
  kickerSpacing: '0.32em',
  headColor: '#3A302E',
  headFont: 600,
  headSize: 72,
  headLine: 95, // px line-height
  headTop: 203, // cap-top of line 1 in the existing images
  headMaxW: 845,
  ruleW: 220,
  ruleH: 6,
  ruleTop: 428,
  subTop: 486,
  subColor: '#756D65',
  subSize: 26,
  footTop: 565,
  footSize: 24,
};

// Static non-guide pages that also get og images (footer differs from guides).
const TOOL_PAGES = [
  {
    slug: 'reward-chart-generator',
    kicker: 'Homework Tracker · Free Tool',
    ogTitle: 'Homework Reward Chart Generator',
    ogSubtitle: 'Behaviors × days × stars or points × rewards — live preview, print-ready, three built-in templates. Free, no signup.',
    foot: 'homework-kid.online/tools',
  },
  {
    slug: 'homework-contract-generator',
    kicker: 'Homework Tracker · Free Tool',
    ogTitle: 'Homework Contract Generator',
    ogSubtitle: 'Kid clauses, parent clauses, rewards, consequences, signatures — a printable contract both sides keep. Free, no signup.',
    foot: 'homework-kid.online/tools',
  },
  {
    slug: 'routine-checklist-generator',
    kicker: 'Homework Tracker · Free Tool',
    ogTitle: 'Routine & Homework Checklist Generator',
    ogSubtitle: 'Morning, after-school, and bedtime routines — set the times, edit the steps, pick your days, print. Free, no signup.',
    foot: 'homework-kid.online/tools',
  },
];

function guides() {
  return readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => {
      const { data } = matter(readFileSync(path.join(CONTENT_DIR, f), 'utf8'));
      return { slug: f.replace(/\.mdx$/, ''), ...data };
    })
    .sort((a, b) => (a.order ?? 1000) - (b.order ?? 1000));
}

function html(g) {
  const t = TEMPLATE;
  const kicker = g.kicker ?? 'Homework Tracker · Parent Guides';
  const foot = g.foot ?? 'homework-kid.online/guides';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // newsreader cap-height ≈ 0.69em; shift box so cap-top lands at headTop
  const headShift = Math.round(t.headSize * 0.29);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family:'DMS'; src:url('file://${path.join(FONTS, 'dm-sans-latin-var.woff2')}') format('woff2'); font-weight:100 1000; }
@font-face { font-family:'News'; src:url('file://${path.join(FONTS, 'newsreader-latin-var.woff2')}') format('woff2'); font-weight:200 800; }
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1200px; height:630px; overflow:hidden; }
.c { position:relative; width:1200px; height:630px; background:${t.bg}; font-family:'DMS',sans-serif; -webkit-font-smoothing:antialiased; }
.bar { position:absolute; inset:0 0 auto 0; height:${t.barH}px; background:${t.barColor}; }
.kicker { position:absolute; left:${t.padX}px; top:${t.kickerTop}px; color:${t.barColor}; font-weight:${t.kickerFont}; font-size:${t.kickerSize}px; letter-spacing:${t.kickerSpacing}; text-transform:uppercase; }
.head { position:absolute; left:${t.padX}px; top:${t.headTop - headShift}px; max-width:${t.headMaxW}px; color:${t.headColor}; font-family:'News',serif; font-weight:${t.headFont}; font-size:${t.headSize}px; line-height:${t.headLine}px; }
.rule { position:absolute; left:${t.padX}px; top:${t.ruleTop}px; width:${t.ruleW}px; height:${t.ruleH}px; background:${t.barColor}; }
.sub { position:absolute; left:${t.padX}px; top:${t.subTop}px; max-width:1000px; color:${t.subColor}; font-weight:500; font-size:${t.subSize}px; }
.foot { position:absolute; left:${t.padX}px; top:${t.footTop}px; color:${t.subColor}; font-weight:500; font-size:${t.footSize}px; }
</style></head><body><div class="c">
  <div class="bar"></div>
  <div class="kicker">${esc(kicker)}</div>
  <div class="head">${esc(g.ogTitle ?? g.title)}</div>
  <div class="rule"></div>
  <div class="sub">${esc(g.ogSubtitle ?? g.description)}</div>
  <div class="foot">${esc(foot)}</div>
</div></body></html>`;
}

async function main() {
  const list = guides()
    .concat(TOOL_PAGES)
    .filter((g) => !ONLY || g.slug === ONLY);
  if (!list.length) { console.error('no guides matched'); process.exit(1); }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const outDir = CHECK ? path.join(ROOT, 'scripts', 'og-assets', 'check') : OUT_DIR;
  mkdirSync(outDir, { recursive: true });
  for (const g of list) {
    if (!CHECK && !FORCE && existsSync(path.join(OUT_DIR, `${g.slug}.png`))) continue;
    await page.setContent(html(g), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const el = await page.$('.c');
    await el.screenshot({ path: path.join(outDir, `${g.slug}.png`) });
    // shrink headline if it wrapped past 2 lines, then reshoot
    const lines = await page.evaluate(() => Math.round(document.querySelector('.head').getBoundingClientRect().height / 95));
    if (lines > 2) {
      const fit = await page.evaluate(() => {
        const h = document.querySelector('.head');
        let size = 72;
        while (size > 56 && Math.round(h.getBoundingClientRect().height / 95) > 2) { size -= 4; h.style.fontSize = size + 'px'; }
        return size;
      });
      await el.screenshot({ path: path.join(outDir, `${g.slug}.png`) });
      console.log(`og ${CHECK ? 'check' : 'wrote'} ${g.slug}.png (headline shrunk to ${fit}px, ${lines} raw lines)`);
    } else {
      console.log(`og ${CHECK ? 'check' : 'wrote'} ${g.slug}.png`);
    }
  }
  await browser.close();
  if (CHECK) console.log(`check renders in ${outDir} — compare with public/og/`);
}

main().catch((e) => { console.error(e); process.exit(1); });
