import type { Metadata } from 'next';
import { type ComponentType, type ReactNode } from 'react';
import { guideBySlug, guideBody } from '@/lib/guides';
import { guideMetadata, GuideArticle } from './guide-template';
import SemesterCountdown from '@/components/semester-countdown';

/**
 * Custom components usable inside content/guides/*.mdx bodies.
 * Client islands only — everything else stays server-rendered.
 */
const MDX_COMPONENTS: Record<string, ComponentType> = {
  SemesterCountdown,
};

/**
 * Shared implementation behind every /guides/<slug>/page.tsx.
 *
 * ── Why this file no longer compiles MDX at request time ──
 *
 * Root cause of the December /guides 500s (all guide pages, not just the
 * five newest): src/app/layout.tsx exports `dynamic = 'force-dynamic'`
 * (analytics tags are read from D1 per request), so no route — /guides/*
 * included — is prerendered at build time. The Cloudflare worker therefore
 * renders every guide request at runtime, and this path used to run a
 * runtime MDX compiler (the remote-MDX RSC compile step, plus remark-gfm)
 * on the committed markdown body. MDX compilation fails under workerd — the
 * failure mode open-next.config.ts has documented since the first incident
 * ("runtime compileMDX ... fails in workerd → 500s") — so every cache-miss
 * render 500ed while the (MDX-free) homepage kept working. That is also why
 * the committed AFFECTED_GUIDE_DATA fallback in src/lib/guides.ts never
 * helped: the data was never the problem.
 *
 * Fix: the bodies are committed strings that ship inside the Worker bundle
 * (statically imported via src/lib/guides.ts), and the render step below is
 * a self-contained markdown renderer covering exactly the feature set the
 * content files use: paragraphs, # headings, - / 1. lists, GFM tables,
 * fenced code blocks, blockquotes, **bold** / *italic* / `code` /
 * [links](/x) / images, the <section>/<div> wrappers, and the
 * <SemesterCountdown /> island. No runtime MDX compilation, no Node APIs,
 * no publish-time generation step — safe to render on any cache miss.
 *
 * If a guide body starts using a new markdown feature, extend
 * renderBlocks/parseInline below; the JSX-balance test in
 * src/lib/guides.test.ts keeps the wrappers well-formed.
 */

type KeyGen = { n: number };
const nextKey = (gen: KeyGen, prefix: string) => `${prefix}${gen.n++}`;

const INLINE_RE =
  /(!\[[^\]]*\]\([^)\s]+\))|(`[^`]+`)|(\*\*(?:[^*]|\*(?!\*))+\*\*)|(\[[^\]]+\]\([^)\s]+\))|(\*[^*]+\*)/;

/** Inline markdown → React nodes: images, code, bold, links, emphasis. */
function parseInline(src: string, gen: KeyGen, prefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = new RegExp(INLINE_RE.source, 'g');
  let last = 0;
  for (const m of src.matchAll(re)) {
    const start = m.index ?? 0;
    if (start > last) nodes.push(src.slice(last, start));
    const tok = m[0];
    if (m[1]) {
      const img = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(tok);
      nodes.push(img ? <img key={nextKey(gen, prefix)} src={img[2]} alt={img[1]} /> : tok);
    } else if (m[2]) {
      nodes.push(<code key={nextKey(gen, prefix)}>{tok.slice(1, -1)}</code>);
    } else if (m[3]) {
      nodes.push(
        <strong key={nextKey(gen, prefix)}>{parseInline(tok.slice(2, -2), gen, prefix)}</strong>,
      );
    } else if (m[4]) {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(tok);
      nodes.push(
        link ? (
          <a key={nextKey(gen, prefix)} href={link[2]}>
            {parseInline(link[1], gen, prefix)}
          </a>
        ) : (
          tok
        ),
      );
    } else {
      nodes.push(<em key={nextKey(gen, prefix)}>{parseInline(tok.slice(1, -1), gen, prefix)}</em>);
    }
    last = start + tok.length;
  }
  if (last < src.length) nodes.push(src.slice(last));
  return nodes;
}

type Wrapper = { tag: 'section' | 'div'; children: ReactNode[] };

/** Block markdown → React nodes (see the file header for the feature set). */
function renderBlocks(src: string, gen: KeyGen): ReactNode[] {
  const lines = src.split('\n');
  const root: ReactNode[] = [];
  const stack: Wrapper[] = [];
  const sink = () => (stack.length ? stack[stack.length - 1].children : root);

  const para: string[] = [];
  const flushPara = () => {
    if (para.length) {
      const text = para.join(' ').trim();
      para.length = 0;
      if (text) sink().push(<p key={nextKey(gen, 'p')}>{parseInline(text, gen, 'pi')}</p>);
    }
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    if (line.startsWith('```')) {
      flushPara();
      const buf: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        buf.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence
      sink().push(
        <pre key={nextKey(gen, 'pre')}>
          <code>{buf.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    if (line === '<section>') {
      flushPara();
      stack.push({ tag: 'section', children: [] });
      i += 1;
      continue;
    }
    if (line === '</section>') {
      flushPara();
      const w = stack.pop();
      if (w?.tag === 'section') sink().push(<section key={nextKey(gen, 'sec')}>{w.children}</section>);
      i += 1;
      continue;
    }
    if (line === '<div>') {
      flushPara();
      stack.push({ tag: 'div', children: [] });
      i += 1;
      continue;
    }
    if (line === '</div>') {
      flushPara();
      const w = stack.pop();
      if (w?.tag === 'div') sink().push(<div key={nextKey(gen, 'div')}>{w.children}</div>);
      i += 1;
      continue;
    }

    const component = /^<([A-Z]\w*)\s*\/>$/.exec(line);
    if (component) {
      flushPara();
      const Island = MDX_COMPONENTS[component[1]];
      if (Island) sink().push(<Island key={nextKey(gen, 'island')} />);
      i += 1;
      continue;
    }

    if (!line) {
      flushPara();
      i += 1;
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      flushPara();
      const Tag = `h${Math.min(heading[1].length, 6)}` as 'h1';
      sink().push(<Tag key={nextKey(gen, 'h')}>{parseInline(heading[2], gen, 'hi')}</Tag>);
      i += 1;
      continue;
    }

    if (line.startsWith('|')) {
      flushPara();
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const data = rows.filter((cells) => !isSeparatorRow(cells));
      if (data.length >= 2) {
        const head = data[0];
        const body = data.slice(1);
        sink().push(
          <table key={nextKey(gen, 'table')}>
            <thead>
              <tr>
                {head.map((cell, ci) => (
                  <th key={`th${ci}`}>{parseInline(cell, gen, 'th')}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row, ri) => (
                <tr key={`tr${ri}`}>
                  {row.map((cell, ci) => (
                    <td key={`td${ci}`}>{parseInline(cell, gen, 'td')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>,
        );
      } else if (data.length === 1) {
        sink().push(<p key={nextKey(gen, 'p')}>{parseInline(data[0].join(' · '), gen, 'pi')}</p>);
      }
      continue;
    }

    if (line.startsWith('>')) {
      flushPara();
      const quotes: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quotes.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      sink().push(
        <blockquote key={nextKey(gen, 'bq')}>
          {quotes.map((q, qi) => (
            <p key={`q${qi}`}>{parseInline(q, gen, 'qi')}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      flushPara();
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      sink().push(
        <ul key={nextKey(gen, 'ul')}>
          {items.map((item, ii) => (
            <li key={`li${ii}`}>{parseInline(item, gen, 'li')}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      flushPara();
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      sink().push(
        <ol key={nextKey(gen, 'ol')}>
          {items.map((item, ii) => (
            <li key={`li${ii}`}>{parseInline(item, gen, 'li')}</li>
          ))}
        </ol>,
      );
      continue;
    }

    para.push(line);
    i += 1;
  }
  flushPara();
  return root;
}

function splitTableRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map((cell) => cell.trim());
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.length > 0 && cells.every((cell) => /^:?-+:?$/.test(cell));
}

export function guideViewMetadata(slug: string): Metadata {
  const guide = guideBySlug(slug);
  return guide ? guideMetadata(guide) : {};
}

export function GuideView({ slug }: { slug: string }) {
  const guide = guideBySlug(slug);
  if (!guide) throw new Error(`guide not found: ${slug}`);

  return (
    <GuideArticle guide={guide}>
      {renderGuideBody(guideBody(slug))}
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

/** Render a committed guide body (markdown source) to React nodes. */
export function renderGuideBody(body: string): ReactNode[] {
  return renderBlocks(body, { n: 0 });
}
