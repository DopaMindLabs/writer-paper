import { defineConfig } from '@playwright/test';
import type { CoverageReportOptions } from 'monocart-reporter';
import { writeFile } from 'node:fs/promises';
import defaults from './playwright.config.ts';

const coverage: CoverageReportOptions = {
  name: 'Writer Paper web coverage',
  outputDir: 'e2e-coverage',
  entryFilter: entry => entry.url?.startsWith('http://127.0.0.1:4173/assets/') ?? false,
  sourceFilter: path => !path.includes('node_modules/') && /(^|\/)src\/.*\.tsx?$/.test(path)
    && !path.endsWith('src/main.tsx') && !path.endsWith('.d.ts'),
  reports: [['v8', {inline:true}], ['console-summary'], ['lcov']],
  async onEnd(results) {
    if (!results?.files.some(file => file.sourcePath.endsWith('src/app/App.tsx'))) {
      throw new Error('Missing application source coverage. Check the browser source maps.');
    }
    await writeFile('e2e-coverage/coverage-summary.json', JSON.stringify(results.summary, null, 2));
  },
};

export default defineConfig({
  ...defaults,
  metadata: { coverage: true },
  forbidOnly: true,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    [process.env.CI ? 'github' : 'list'],
    ['monocart-reporter', { outputFile: 'playwright-report/index.html', coverage }],
  ],
  webServer: {
    command: 'npm run build:e2e && npm run preview -- --outDir ../coverage-web --host 127.0.0.1 --strictPort --bypass-lock',
    port: 4173,
    timeout: 180_000,
  },
});
