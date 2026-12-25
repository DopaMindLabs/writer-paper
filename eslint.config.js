import js from '@eslint/js';
import ts from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';
import { featureImports } from './scripts/featureImports.mjs';

const sharedUi = {
  group: ['@dnd-kit/*', '@radix-ui/*', 'lucide-react', 'lucide-react/*', 'class-variance-authority', 'clsx', 'tailwind-merge'],
  message: 'Use the shared components and helpers exported by @dopamindlabs/writer-ui.',
};

export default [
  { ignores: ['android/**', 'ios/**', 'desktop/**', 'web-dist/**', 'native-dist/**', 'playwright-report/**', 'dist/**', 'storybook-static/**', 'coverage/**', 'e2e-coverage/**', 'coverage-web/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': hooks },
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      ...hooks.configs.recommended.rules,
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      complexity: ['error', 12],
      'max-params': ['error', 3],
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
    },
  },
  { files: ['**/*.test.{ts,tsx}'], rules: { 'max-lines-per-function': 'off' } },
  {
    files: ['src/**/*.{ts,tsx}', '.storybook/**/*.{ts,tsx}'],
    plugins: { writer: { rules: { 'feature-imports': featureImports } } },
    rules: {
      'writer/feature-imports': 'error',
      'no-restricted-imports': ['error', {
        patterns: [
          sharedUi,
          { regex: '^\\.\\./', message: 'Use the @/ path alias for imports outside this folder.' },
        ],
      }],
    },
  },
  {
    // The package emits ESM for other projects. Its relative .js paths must work outside Vite.
    files: ['src/core/engine/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          sharedUi,
          {
            group: ['@/*', '@dopamindlabs/writer-ui', '@dopamindlabs/writer-ui/*'],
            message: 'Keep the embeddable Paper package independent of the standalone app and Writer UI.',
          },
        ],
      }],
    },
  },
];
