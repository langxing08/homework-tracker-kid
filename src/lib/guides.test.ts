import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { GUIDES, guideBySlug, guideBody } from './guides';
import matter from 'gray-matter';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'guides');
const EXPECTED_SLUGS = [
  'track-child-homework',
  'homework-reward-chart',
  'after-school-homework-routine',
  'token-economy-for-kids',
  'adhd-homework-guide',
  'how-to-motivate-child-homework',
  'weekly-homework-schedule-template',
];

describe('content pipeline: content/guides/*.mdx', () => {
  it('every file in content/guides is registered in GUIDES', () => {
    const files = readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.mdx')).map((f) => f.replace(/\.mdx$/, '')).sort();
    const registered = GUIDES.map((g) => g.slug).sort();
    expect(registered).toEqual(files);
  });

  it('contains the 7 migrated guides with stable order', () => {
    expect(GUIDES.slice(0, EXPECTED_SLUGS.length).map((g) => g.slug)).toEqual(EXPECTED_SLUGS);
  });

  it('slugs are unique', () => {
    expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(GUIDES.length);
  });

  for (const g of GUIDES) {
    it(`${g.slug}: required metadata present and well-formed`, () => {
      expect(g.title.length).toBeGreaterThan(10);
      expect(g.h1.length).toBeGreaterThan(10);
      expect(g.description.length).toBeGreaterThan(50);
      expect(['tracking', 'rewards', 'routine', 'commercial']).toContain(g.cluster);
      expect(g.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(g.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(g.ogTitle.length).toBeGreaterThan(5);
      expect(g.ogSubtitle.length).toBeGreaterThan(5);
    });

    it(`${g.slug}: body is non-empty markdown with headings`, () => {
      const body = guideBody(g.slug);
      expect(body.trim().length).toBeGreaterThan(500);
      expect(body).toMatch(/^## /m);
    });

    it(`${g.slug}: og image exists at public/og/<slug>.png`, () => {
      expect(existsSync(path.join(process.cwd(), 'public', 'og', `${g.slug}.png`))).toBe(true);
    });

    it(`${g.slug}: faq entries (if any) have question and answer`, () => {
      for (const f of g.faq) {
        expect(f.q.length).toBeGreaterThan(10);
        expect(f.a.length).toBeGreaterThan(40);
      }
    });
  }

  it('guideBySlug round-trips', () => {
    for (const g of GUIDES) {
      expect(guideBySlug(g.slug)?.slug).toBe(g.slug);
    }
    expect(guideBySlug('no-such-guide')).toBeUndefined();
  });

  it('mdx source files carry valid frontmatter delimiters', () => {
    for (const f of readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.mdx'))) {
      const raw = readFileSync(path.join(CONTENT_DIR, f), 'utf8');
      expect(raw.startsWith('---\n'), f).toBe(true);
      expect(raw.indexOf('---', 4)).toBeGreaterThan(4);
    }
  });

  it('static registry matches a fresh parse of content/guides/*.mdx (no build step)', () => {
    // GUIDES is derived from statically-imported raw MDX (see
    // src/lib/guides.ts), so there is no generated artifact that can go
    // stale. This test fails loudly if a content file is added without a
    // matching static import, or edited in a way the loader would reject at
    // build/render time.
    for (const g of GUIDES) {
      const { data, content } = matter(readFileSync(path.join(CONTENT_DIR, `${g.slug}.mdx`), 'utf8'));
      expect(g.title).toBe(data.title);
      expect(g.h1).toBe(data.h1);
      expect(g.description).toBe(data.description);
      expect(g.cluster).toBe(data.cluster);
      expect(g.published).toBe(data.published);
      expect(g.updated).toBe(data.updated);
      expect(g.ogTitle).toBe(typeof data.ogTitle === 'string' && data.ogTitle ? data.ogTitle : data.title);
      expect(g.ogSubtitle).toBe(typeof data.ogSubtitle === 'string' && data.ogSubtitle ? data.ogSubtitle : data.description);
      expect(g.faqRender).toBe(data.faqRender === 'manual' ? 'manual' : 'auto');
      expect(g.faq).toEqual(
        (Array.isArray(data.faq) ? data.faq : []).map((f: { q: string; a: string }) => ({ q: f.q, a: f.a })),
      );
      expect(guideBody(g.slug)).toBe(content.trim());
    }
  });
});

describe('/guides hub scenario groups (C1 upgrade)', () => {
  it('every guide appears in exactly one hub group', async () => {
    const { GUIDE_GROUPS } = await import('../app/guides/guides-content');
    const seen: string[] = [];
    for (const grp of GUIDE_GROUPS) for (const s of grp.slugs) seen.push(s);
    const dupes = seen.filter((s, i) => seen.indexOf(s) !== i);
    expect(dupes, `slugs in multiple groups: ${dupes.join(', ')}`).toEqual([]);
    const missing = GUIDES.map((g) => g.slug).filter((s) => !seen.includes(s));
    expect(missing, `guides missing from hub: ${missing.join(', ')}`).toEqual([]);
    const ghosts = seen.filter((s) => !guideBySlug(s));
    expect(ghosts, `hub links to unknown slugs: ${ghosts.join(', ')}`).toEqual([]);
  });

  it('seasonal overlay (C1 second upgrade) cross-lists existing guides only — never replaces the index', async () => {
    const { GUIDE_GROUPS, SEASONAL_GROUP } = await import('../app/guides/guides-content');
    const index = new Set(GUIDE_GROUPS.flatMap((g) => g.slugs));
    const ghosts = SEASONAL_GROUP.slugs.filter((s) => !guideBySlug(s));
    expect(ghosts, `seasonal strip links to unknown slugs: ${ghosts.join(', ')}`).toEqual([]);
    const notIndexed = SEASONAL_GROUP.slugs.filter((s) => !index.has(s));
    expect(notIndexed, `seasonal-only guides break the complete-index rule: ${notIndexed.join(', ')}`).toEqual([]);
    expect(SEASONAL_GROUP.slugs.length).toBeGreaterThanOrEqual(5);
  });
});

describe('five previously-500ing guides render from the static registry (root fix)', () => {
  // homework-chart, homework-by-age, homework-assignment-tracker,
  // homework-tracker and adhd-homework-guide kept returning 500 because
  // their content only existed via the generated registry, which publishing
  // paths that skip npm lifecycle hooks (opennextjs-cloudflare build/preview)
  // never regenerate. src/lib/guides.ts now derives every guide from
  // statically-imported MDX with no build-time generation step; these tests
  // pin these slugs to their MDX source, pin the static route files that put
  // the pages in the build output, and guard MDX compile safety.
  const AFFECTED = [
    'homework-chart',
    'homework-by-age',
    'homework-assignment-tracker',
    'homework-tracker',
    'adhd-homework-guide',
  ] as const;

  const collapse = (s: string) => s.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();

  for (const slug of AFFECTED) {
    it(`${slug}: committed data matches content/guides/${slug}.mdx`, () => {
      const raw = readFileSync(path.join(CONTENT_DIR, `${slug}.mdx`), 'utf8');
      const { data, content } = matter(raw);
      const g = guideBySlug(slug);
      expect(g, `guideBySlug('${slug}') must resolve`).toBeDefined();
      expect(g!.title).toBe(data.title);
      expect(g!.h1).toBe(data.h1);
      expect(g!.description).toBe(data.description);
      expect(g!.cluster).toBe(data.cluster);
      expect(g!.published).toBe(data.published);
      expect(g!.updated).toBe(data.updated);
      expect(g!.ogTitle).toBe(data.ogTitle ?? data.title);
      expect(g!.ogSubtitle).toBe(data.ogSubtitle ?? data.description);
      expect(g!.faqRender).toBe(data.faqRender === 'manual' ? 'manual' : 'auto');
      expect(g!.faq).toEqual(
        (Array.isArray(data.faq) ? data.faq : []).map((f: { q: string; a: string }) => ({ q: f.q, a: f.a })),
      );
      expect(collapse(guideBody(slug))).toBe(collapse(content));
      expect(guideBody(slug).trim().length).toBeGreaterThan(500);
    });

    it(`${slug}: static route page.tsx exists in the build output`, () => {
      const page = readFileSync(path.join(process.cwd(), 'src', 'app', 'guides', slug, 'page.tsx'), 'utf8');
      expect(page).toContain(`const slug = '${slug}';`);
    });
  }

  it('JSX wrapper tags are balanced in every guide body (MDX compile safety)', () => {
    for (const f of readdirSync(CONTENT_DIR).filter((name) => name.endsWith('.mdx'))) {
      const body = matter(readFileSync(path.join(CONTENT_DIR, f), 'utf8')).content;
      for (const tag of ['section', 'div']) {
        const open = body.split(new RegExp(`<${tag}(?=[\\s>])`)).length - 1;
        const close = body.split(`</${tag}>`).length - 1;
        expect(open, `${f}: <${tag}> open/close mismatch`).toBe(close);
      }
    }
  });
});
