/**
 * Ambient typing for raw-text MDX imports in src/lib/guides.ts.
 *
 * `next build` resolves each `content/guides/*.mdx?raw` import via the
 * webpack `asset/source` rule in next.config.ts (the file ships as a UTF-8
 * string in the server bundle); vitest resolves the same `?raw` imports
 * natively via Vite. This wildcard declaration gives TypeScript the type for
 * both.
 *
 * This MUST stay a global script declaration file — no top-level imports or
 * exports. A `declare module '*.mdx?raw'` written inside a module (e.g. in
 * guides.ts) becomes a module augmentation, and augmentations require the
 * target module to already exist, so `next build`'s type check fails with
 * "Invalid module name in augmentation, module '*.mdx?raw' cannot be found".
 * tsconfig.json's include of every TypeScript file picks this up automatically.
 */
declare module '*.mdx?raw' {
  const source: string;
  export default source;
}
