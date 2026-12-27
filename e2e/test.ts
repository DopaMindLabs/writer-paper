import { test as base, type Page } from '@playwright/test';
import { addCoverageReport } from 'monocart-reporter';

export { expect } from '@playwright/test';

export async function track(page: Page) {
  if (base.info().config.metadata.coverage) {
    await page.coverage.startJSCoverage({ resetOnNavigation: false });
  }
  return page;
}

// The update and offline tests deliberately close tabs. Flush before Chromium
// discards their counters, including those from a separate persistent profile.
export async function flush(page: Page) {
  if (base.info().config.metadata.coverage && !page.isClosed()) {
    await addCoverageReport(await page.coverage.stopJSCoverage(), base.info());
  }
}

// A reload can discard counters for the previous copy of the same bundle.
export async function reload(page: Page) {
  await flush(page);
  await track(page);
  await page.reload();
}

export const test = base.extend({
  page: async ({ page }, runTest) => {
    await runTest(await track(page));
    await flush(page);
  },
});

// Exercise the handwriting editor from the sample, including when a second tab reopens it.
export async function handwriting(page: Page) {
  await page.goto('/');
  const sample = page.getByRole('button',{name:'See a sample'});
  await sample.or(page.getByLabel('Page title')).waitFor();
  if (await sample.isVisible()) await sample.click();
}
