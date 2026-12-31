// /guides/homework-contract — concept guide: "What is a homework contract".
//
// The body is rendered straight from content/guides/homework-contract.mdx:
// this route is fully static, so MDXRemote compiles the MDX at build time and
// nothing MDX-related runs on the request path. Metadata is built from the
// same frontmatter via guideMetadata, exactly like the registry-driven guide
// pages.
import type { Metadata } from 'next';
import matter from 'gray-matter';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rawGuide from '../../../../content/guides/homework-contract.mdx?raw';
import type { Guide } from '@/lib/guides';
import { GuideArticle, guideMetadata } from '../guide-template';

const slug = 'homework-contract';

const { data, content } = matter(rawGuide);
const fm = data as Record<string, unknown>;
const str = (key: string): string => {
  const value = fm[key];
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`content/guides/${slug}.mdx: frontmatter field "${key}" is required`);
  }
  return value;
};

// Mirror of the registry's parse rules (src/lib/guides.ts) applied to this
// file's own frontmatter, so the page keeps working even though the slug is
// not (yet) registered in RAW_GUIDE_FILES.
const guide: Guide = {
  slug,
  title: str('title'),
  h1: str('h1'),
  description: str('description'),
  cluster: str('cluster') as Guide['cluster'],
  published: str('published'),
  updated: str('updated'),
  ogTitle: typeof fm.ogTitle === 'string' && fm.ogTitle ? fm.ogTitle : str('title'),
  ogSubtitle: typeof fm.ogSubtitle === 'string' && fm.ogSubtitle ? fm.ogSubtitle : str('description'),
  order: typeof fm.order === 'number' ? fm.order : 1000,
  faqRender: fm.faqRender === 'manual' ? 'manual' : 'auto',
  faq: Array.isArray(fm.faq) ? (fm.faq as Guide['faq']).map((f) => ({ q: f.q, a: f.a })) : [],
};

export const metadata: Metadata = guideMetadata(guide);

export default function Page() {
  return (
    <GuideArticle guide={guide}>
      {/* section/div wrappers in the MDX map to their intrinsic elements. */}
      <MDXRemote
        source={content}
        components={{ section: 'section', div: 'div' }}
        options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
      />
    </GuideArticle>
  );
}
