// /guides/homework-contract — concept guide: "What is a homework contract".
//
// The body is rendered straight from content/guides/homework-contract.mdx.
//
// Root cause of the production 500 (since the 12-31 release): this was the
// only guide page still rendering through next-mdx-remote's MDXRemote, which
// compiles MDX to JavaScript and evaluates it on the render path with
// `new Function`. The Cloudflare Worker runtime (workerd) forbids dynamic
// code evaluation, so the first post-deploy render of this route threw
// mid-stream — the response shipped the <title> and then errored, and the
// framework's 500 error page is what carried the robots noindex. The body is
// now parsed with the small workerd-safe renderer below (the same approach
// the registry-driven guide pages take), so nothing MDX-toolchain-related
// runs on the request path. Frontmatter still parses with gray-matter and
// metadata still comes from guideMetadata: approved title, description,
// canonical, H1, article copy and internal links are unchanged, and the
// metadata sets no robots directive, so the page is indexable like its
// siblings.
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import matter from 'gray-matter';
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

// ---- workerd-safe renderer for the MDX subset this article uses ----------
// Constructs: <section>/<div> wrappers (kept as their intrinsic elements,
// which is what the previous MDX component mapping intended), ## / ###
// headings, one fenced code block, paragraphs, **bold**, *italic* and
// [links](href). Pure string processing — no MDX compilation, no eval,
// no remark plugins, nothing that needs dynamic code generation.

const INLINE_PATTERN = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|\*([^*]+)\*/;

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest) {
    const match = INLINE_PATTERN.exec(rest);
    if (!match) {
      nodes.push(rest);
      break;
    }
    if (match.index > 0) nodes.push(rest.slice(0, match.index));
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(<strong key={key++}>{renderInline(match[1])}</strong>);
    } else if (token.startsWith('[')) {
      nodes.push(
        <a key={key++} href={match[3]}>
          {match[2]}
        </a>,
      );
    } else {
      nodes.push(<em key={key++}>{renderInline(match[4])}</em>);
    }
    rest = rest.slice(match.index + token.length);
  }
  return nodes;
}

function renderNodes(lines: string[], start: number, closer: string | null): [ReactNode[], number] {
  const nodes: ReactNode[] = [];
  let key = 0;
  let i = start;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (closer && line === closer) return [nodes, i + 1];
    if (!line || line === '</section>' || line === '</div>') {
      i += 1;
      continue;
    }
    if (line === '<section>' || line === '<div>') {
      const [children, next] = renderNodes(lines, i + 1, line === '<section>' ? '</section>' : '</div>');
      if (line === '<section>') {
        nodes.push(<section key={key++}>{children}</section>);
      } else {
        nodes.push(<div key={key++}>{children}</div>);
      }
      i = next;
      continue;
    }
    if (line.startsWith('```')) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1; // skip the closing fence
      nodes.push(
        <pre key={key++}>
          <code>{code.join('\n')}</code>
        </pre>,
      );
      continue;
    }
    if (line.startsWith('### ')) {
      nodes.push(<h3 key={key++}>{renderInline(line.slice(4))}</h3>);
      i += 1;
      continue;
    }
    if (line.startsWith('## ')) {
      nodes.push(<h2 key={key++}>{renderInline(line.slice(3))}</h2>);
      i += 1;
      continue;
    }
    const paragraph: string[] = [line];
    i += 1;
    while (i < lines.length) {
      const nextLine = lines[i].trim();
      if (
        !nextLine ||
        nextLine.startsWith('#') ||
        nextLine.startsWith('```') ||
        nextLine === '<section>' ||
        nextLine === '</section>' ||
        nextLine === '<div>' ||
        nextLine === '</div>'
      ) {
        break;
      }
      paragraph.push(nextLine);
      i += 1;
    }
    nodes.push(<p key={key++}>{renderInline(paragraph.join(' '))}</p>);
  }
  return [nodes, i];
}

const [articleBlocks] = renderNodes(content.split('\n'), 0, null);

export default function Page() {
  return <GuideArticle guide={guide}>{articleBlocks}</GuideArticle>;
}
