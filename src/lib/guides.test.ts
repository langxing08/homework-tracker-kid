import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { GUIDES, guideBySlug, guideBody } from './guides';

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

  it('guideBody matches the committed MDX source (no generated artifact involved)', () => {
    for (const g of GUIDES) {
      const raw = readFileSync(path.join(CONTENT_DIR, `${g.slug}.mdx`), 'utf8');
      const delimiter = raw.indexOf('\n---\n');
      expect(delimiter).toBeGreaterThan(0);
      const body = raw.slice(delimiter + '\n---\n'.length).trim();
      expect(guideBody(g.slug)).toBe(body);
    }
  });

  it('registry has no build-time generated artifact dependency', () => {
    const source = readFileSync(path.join(process.cwd(), 'src', 'lib', 'guides.ts'), 'utf8');
    expect(source).not.toContain('guides-data.generated');
  });

  it('no package.json script invokes the registry generator anymore', () => {
    const pkg = JSON.parse(readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    };
    for (const [name, cmd] of Object.entries(pkg.scripts)) {
      expect(cmd, `script ${name}`).not.toContain('build-guides-registry');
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
