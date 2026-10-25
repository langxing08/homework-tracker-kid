import type { Metadata } from 'next';
import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { guideBySlug, guideBody } from '@/lib/guides';
import { guideMetadata, GuideArticle } from './guide-template';
import SemesterCountdown from '@/components/semester-countdown';

/**
 * Custom MDX components usable inside content/guides/*.mdx.
 * Client islands only — everything else stays server-rendered.
 */
const MDX_COMPONENTS = { SemesterCountdown };

/**
 * Shared implementation behind every generated /guides/<slug>/page.tsx.
 * The per-slug page files are build artifacts written by
 * scripts/build-guides-registry.mjs from content/guides/<slug>.mdx —
 * static routes keep the Cloudflare deployment fully prerendered
 * (dynamic [slug] routes would need an incremental cache backend).
 */

export function guideViewMetadata(slug: string): Metadata {
  const guide = guideBySlug(slug);
  return guide ? guideMetadata(guide) : {};
}

export async function GuideView({ slug }: { slug: string }) {
  const guide = guideBySlug(slug);
  if (!guide) throw new Error(`guide not found: ${slug}`);

  const { content } = await compileMDX({
    source: guideBody(slug),
    components: MDX_COMPONENTS,
    options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
  });

  return (
    <GuideArticle guide={guide}>
      {content}
      {guide.faqRender === 'auto' && guide.faq.length > 0 && (
        <section>
          <h2>Frequently Asked Questions</h2>
          {guide.faq.map((f) => (
            <div key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </section>
      )}
    </GuideArticle>
  );
}
