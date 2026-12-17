/**
 * Ambient type for the raw-text MDX imports in src/lib/guides.ts.
 *
 * The `?raw` query is served at pack time by webpack's asset/source rule
 * (next.config.ts) and natively by Vite/vitest; this declaration only
 * teaches TypeScript what those imports resolve to, so the import lines in
 * src/lib/guides.ts need no @ts-expect-error suppression.
 *
 * This file must stay script-scope: no top-level imports or exports. A
 * `declare module` pattern inside a file that is itself a module is parsed
 * as a module augmentation, and augmenting the wildcard '*.mdx?raw' makes
 * `next build`'s type check fail with: Invalid module name in augmentation,
 * module '*.mdx?raw' cannot be found.
 */
declare module '*.mdx?raw' {
  const content: string;
  export default content;
}
