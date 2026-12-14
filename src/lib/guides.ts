import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export type GuideFaq = { q: string; a: string };

export type Guide = {
  slug: string;
  title: string;
  h1: string;
  description: string;
  cluster: 'tracking' | 'rewards' | 'routine' | 'commercial';
  published: string;
  updated: string;
  ogTitle: string;
  ogSubtitle: string;
  order: number;
  faqRender: 'manual' | 'auto';
  faq: GuideFaq[];
};

/**
 * Static, generation-free guide registry.
 *
 * A guide = one MDX file in content/guides/, committed to the repo. The
 * registry is derived from those files the first time this module loads —
 * i.e. during `next build` prerendering (and in vitest), on the build
 * machine, where the files are present. Metadata and bodies are then baked
 * into the prerendered HTML/RSC payloads, so the deployed worker never
 * needs the content directory at runtime and there is no
 * guides-data.generated.ts artifact and no build hook producing one:
 * plain `next build` is sufficient. Adding a guide means adding
 * content/guides/<slug>.mdx plus the small static route file
 * src/app/guides/<slug>/page.tsx.
 */
type LoadedGuide = { meta: Guide; body: string };

/** Parse the flat frontmatter block used by content/guides/*.mdx. */
function parseFrontmatter(raw: string): { meta: Record<string, string>; faq: GuideFaq[]; body: string } {
  const lines = raw.split(/\r?\n/);
  let end = 1;
  while (end < lines.length && lines[end] !== '---') end += 1;
  const meta: Record<string, string> = {};
  const faq: GuideFaq[] = [];
  const unquote = (value: string): string => {
    const t = value.trim();
    if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) {
      return t.slice(1, -1).replace(/\\"/g, '"');
    }
    return t;
  };
  for (const line of lines.slice(1, end)) {
    const faqQ = line.match(/^\s*-\s+q:\s*(.*)$/);
    if (faqQ) {
      faq.push({ q: unquote(faqQ[1]), a: '' });
      continue;
    }
    const faqA = line.match(/^\s+a:\s*(.*)$/);
    if (faqA && faq.length > 0) {
      faq[faq.length - 1].a = unquote(faqA[1]);
      continue;
    }
    const kv = line.match(/^([A-Za-z][A-Za-z0-9]*):\s*(.*)$/);
    if (kv) meta[kv[1]] = unquote(kv[2]);
  }
  return { meta, faq, body: lines.slice(end + 1).join('\n').trim() };
}

function loadGuides(): LoadedGuide[] {
  const contentDir = path.join(process.cwd(), 'content', 'guides');
  try {
    return readdirSync(contentDir)
      .filter((f) => f.endsWith('.mdx'))
      .map((fileName) => {
        const slug = fileName.replace(/\.mdx$/, '');
        const raw = readFileSync(path.join(contentDir, fileName), 'utf8');
        const { meta, faq, body } = parseFrontmatter(raw);
        const rawCluster = meta.cluster;
        const cluster: Guide['cluster'] =
          rawCluster === 'tracking' || rawCluster === 'rewards' || rawCluster === 'routine' || rawCluster === 'commercial'
            ? rawCluster
            : 'routine';
        const parsedOrder = meta.order !== undefined ? Number.parseInt(meta.order, 10) : Number.NaN;
        const guide: Guide = {
          slug,
          title: meta.title ?? '',
          h1: meta.h1 ?? '',
          description: meta.description ?? '',
          cluster,
          published: meta.published ?? '',
          updated: meta.updated ?? '',
          ogTitle: meta.ogTitle || meta.title || '',
          ogSubtitle: meta.ogSubtitle || meta.description || '',
          order: Number.isFinite(parsedOrder) ? parsedOrder : 1000,
          faqRender: meta.faqRender === 'manual' ? 'manual' : 'auto',
          faq,
        };
        return { meta: guide, body };
      })
      .sort((a, b) => a.meta.order - b.meta.order || a.meta.slug.localeCompare(b.meta.slug));
  } catch {
    // content/guides is unreadable in this environment (e.g. the worker
    // runtime). Module import must never throw there; CI and the vitest
    // suite run on the build machine and fail loudly if this comes back
    // empty (empty registry breaks every guide route's prerender).
    return [];
  }
}

const ALL_GUIDES: LoadedGuide[] = loadGuides();

/** Guide metadata only (no body) — safe for the hub, sitemap and related links. */
export const GUIDES: Guide[] = ALL_GUIDES.map((g) => g.meta);

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/** MDX body source for a guide (frontmatter stripped). */
export function guideBody(slug: string): string {
  const guide = ALL_GUIDES.find((g) => g.meta.slug === slug);
  if (!guide) throw new Error(`guide not found: ${slug}`);
  return guide.body;
}
