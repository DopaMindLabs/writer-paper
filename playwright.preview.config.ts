import { defineConfig, devices } from '@playwright/test';
import { previewOrigin } from './scripts/preview-origin';
import { stateFile } from './playwright.preview.setup';

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/preview-smoke.spec.ts',
  globalSetup: './playwright.preview.setup.ts',
  forbidOnly: true,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  expect: { timeout: 15_000 },
  reporter: [
    [process.env.CI ? 'github' : 'list'],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: previewOrigin(process.env.E2E_BASE_URL ?? ''),
    storageState: stateFile,
    screenshot: 'only-on-failure',
    // Network traces may contain the authenticated preview cookie.
    trace: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
