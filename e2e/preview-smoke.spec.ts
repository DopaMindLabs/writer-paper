import { expect, test as base } from '@playwright/test';

const test = base.extend({
  page: async ({ page }, runTest) => {
    const violations: string[] = [];
    page.on('console', message => {
      if (message.type() === 'error' && /Content Security Policy/i.test(message.text())) {
        violations.push(message.text());
      }
    });
    await runTest(page);
    expect(violations, 'Browser content security policy violations').toEqual([]);
  },
});

test('loads the editor and installs the offline worker under the deployed policy', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
  expect(response?.headers()['content-security-policy']).toContain("default-src 'self'");
  await page.getByRole('button', {name:'See a sample'}).click();
  await expect(page.getByLabel('Page title')).toBeVisible();
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest');
  await page.getByRole('button', { name: 'Pages', exact: true }).click();
  await expect(page.getByText('Ready to use offline')).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
});

test('opens the Storybook guide and an interactive sketchbook', async ({ page }) => {
  await page.goto('/storybook/?path=/docs/guides-start-here--docs');
  const preview = page.frameLocator('#storybook-preview-iframe');
  await expect(preview.getByRole('heading', { name: 'Writer Paper' })).toBeVisible();
  await preview.getByRole('link', { name: 'Sketchbook', exact: true }).click();
  await expect(page).toHaveURL(/\/storybook\/\?path=\/story\/sketchbook-app--desktop$/);
  await expect(preview.getByLabel('Page title')).toHaveValue('Alpine study');
  const mark = preview.locator('img[src$="mark.svg"]');
  await expect(mark).toHaveJSProperty('src', new URL('/storybook/mark.svg', page.url()).href);
  await expect.poll(() => mark.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});
