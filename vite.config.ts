import { fileURLToPath } from 'node:url';
import { webPlugins } from './scripts/web.ts';
import react from '@vitejs/plugin-react';
import { normalizePath, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

const sourceDir = fileURLToPath(new URL('./src', import.meta.url));

// Vitest measures TypeScript directly. The Git install check exercises dist.
const sourceAliases = Object.entries(pkg.exports)
  .sort(([a], [b]) => b.length - a.length)
  .map(([subpath, output]) => ({
    find: pkg.name + subpath.slice(1),
    replacement: fileURLToPath(new URL(output.replace('./dist/', './src/').replace(/\.js$/, '.ts'), import.meta.url)),
  }));

// Stories can exercise the app. A production entry must never depend on the design samples.
const editorBoundary:Plugin = {
  name:'paper-editor-boundary',
  apply:'build',
  moduleParsed({id}) {
    const path=normalizePath(id);
    // The React controls in workspace ship with Paper. Their stories, fixtures
    // and the approved HTML screens belong only in the Storybook build.
    const reference = /\/src\/(screens|guides)\/|\.(stories|fixture|test)\.|\/storyPages\.|\.mdx/;
    if ((path.startsWith(normalizePath(sourceDir)) && reference.test(path)) ||
        /\/node_modules\/(@storybook|storybook)\//.test(path)) {
      this.error('The editor imported a design reference: '+path);
    }
  },
};

export default defineConfig(({ mode }) => ({
  // Keep the HTML source out of the project root so vercel dev routes / to Vite.
  root: 'web',
  publicDir: '../public',
  plugins: [react(), ...(['web','native'].includes(mode) ? [editorBoundary] : []), ...(mode === 'web' ? webPlugins() : [])],
  build: { outDir: mode === 'native' ? '../native-dist' : '../web-dist', emptyOutDir: true },
  resolve: { alias: { '@': sourceDir, '/src': sourceDir } },
  test: {
    root: import.meta.dirname,
    alias: sourceAliases,
    include: ['src/**/*.test.{ts,tsx}', 'test/**/*.test.ts'],
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        '**/*.d.ts', 'src/test/**', 'src/**/*.test.{ts,tsx}', 'src/**/*.stories.{ts,tsx}',
        'src/**/*.fixture.{ts,tsx}', 'src/app/storyPages.tsx',
      ],
      thresholds: {
        lines: 98.2, statements: 97.09, functions: 96.73, branches: 92.01,
        'src/app/**/*.{ts,tsx}': { lines: 95, statements: 95, functions: 95, branches: 95 },
      },
    },
  },
}));
