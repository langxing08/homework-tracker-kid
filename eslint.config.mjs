import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  // build artifacts (open-next bundles a multi-MB handler.mjs — linting it OOMs)
  { ignores: ['.open-next/**', '.next/**', 'out/**', 'test-results/**', 'scripts/og-assets/check/**'] },
  ...compat.extends('next/core-web-vitals'),
];

export default eslintConfig;
