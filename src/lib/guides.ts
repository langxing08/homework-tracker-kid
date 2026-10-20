import { GUIDES_DATA, type GeneratedGuide } from './guides-data.generated';

export type GuideFaq = { q: string; a: string };

export type Guide = Omit<GeneratedGuide, 'body'>;

/**
 * Data-driven guide registry. A guide = one MDX file in content/guides/.
 * Adding a file there automatically creates the route (/guides/<slug>),
 * the og image (scripts/generate-og.mjs), the sitemap entry and the
 * /guides index card — no other code changes.
 *
 * The registry itself is baked at build time by
 * scripts/build-guides-registry.mjs into guides-data.generated.ts
 * (workers cannot read the content dir at runtime).
 */
export const GUIDES: Guide[] = GUIDES_DATA.map(({ body: _body, ...meta }) => meta);

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/** MDX body source for a guide (frontmatter stripped). */
export function guideBody(slug: string): string {
  const guide = GUIDES_DATA.find((g) => g.slug === slug);
  if (!guide) throw new Error(`guide not found: ${slug}`);
  return guide.body;
}
