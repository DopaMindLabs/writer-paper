import { chromium, expect, test, type Page } from '@playwright/test';

async function openReady(page: Page) {
  await page.goto('/');
  await page.getByRole('button', {name: 'Pages', exact: true}).click();
  await expect(page.getByText('Ready to use offline')).toBeVisible();
  await page.getByRole('button', {name: 'Close'}).click();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
}

test('Chromium finds the app installable outside private browsing', async ({baseURL}) => {
  const profile = await chromium.launchPersistentContext('', {
    baseURL,
    channel: 'chromium',
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await profile.newPage();
    await openReady(page);
    const cdp = await profile.newCDPSession(page);
    expect((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors).toEqual([]);
  } finally {
    await profile.close();
  }
});

test('offers a standalone manifest and working home screen icons', async ({page}) => {
  await openReady(page);
  const manifest = await page.evaluate(async () => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (!link) throw new Error('Missing manifest');
    return (await fetch(link.href)).json();
  });
  expect(manifest).toMatchObject({ name: 'Writer Paper', display: 'standalone', start_url: '/', scope: '/' });
  expect(manifest.icons).toEqual(expect.arrayContaining([
    expect.objectContaining({sizes:'192x192', purpose:'any'}),
    expect.objectContaining({sizes:'512x512', purpose:'any'}),
    expect.objectContaining({sizes:'512x512', purpose:'maskable'}),
  ]));
  const dimensions = await page.evaluate(async (icons: {src: string}[]) => {
    const apple = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (!apple) throw new Error('Missing Apple touch icon');
    return Promise.all([...icons, {src:apple.href}].map(async ({src}) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image.naturalWidth + 'x' + image.naturalHeight;
    }));
  }, manifest.icons);
  expect(dimensions).toEqual(['192x192','512x512','512x512','180x180']);
});

test('opens Storybook alongside the installed app without caching the stories', async ({page}) => {
  await openReady(page);
  const cached = await page.evaluate(async () => {
    const files = await Promise.all((await caches.keys()).map(async key => (await caches.open(key)).keys()));
    return files.flat().map(file => new URL(file.url).pathname);
  });
  expect(cached).toContain('/index.html');
  expect(cached.filter(path => path.startsWith('/storybook/'))).toEqual([]);

  await page.goto('/storybook/?path=/docs/guides-start-here--docs');
  const preview = page.frameLocator('#storybook-preview-iframe');
  await expect(preview.getByRole('heading', {name:'Writer Paper'})).toBeVisible();
  await preview.getByRole('link', {name:'Sketchbook', exact:true}).click();
  await expect(page).toHaveURL(/\/storybook\/\?path=\/story\/sketchbook-app--desktop$/);
  await expect(preview.getByLabel('Page title')).toHaveValue('Alpine study');
});

test('draws offline, restores local ink on a cold launch and exports it', async ({page, context}) => {
  await openReady(page);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', {name:'New page'}).click();
  await page.getByLabel('Page title').fill('Offline ink');
  await page.mouse.move(350, 280);
  await page.mouse.down();
  await page.mouse.move(500, 360, {steps: 10});
  await page.mouse.up();
  await expect(page.getByText('Saved', {exact:true})).toBeVisible();
  await page.close();
  const next = await context.newPage();
  const response = await next.goto('/');
  expect(response?.fromServiceWorker()).toBe(true);
  await expect(next.getByLabel('Page title')).toHaveValue('Offline ink');
  await next.getByRole('button', {name:'Export'}).click();
  const file = next.waitForEvent('download');
  await next.getByText('JSON', {exact:true}).click();
  const bytes = await (await (await file).createReadStream()).toArray();
  expect(JSON.parse(Buffer.concat(bytes).toString()).strokes).toHaveLength(1);
});

test('an update waits while either drawing window stays open', async ({page, context}) => {
  await openReady(page);
  const peer = await context.newPage();
  await openReady(peer);
  await page.getByRole('button', {name:'New page'}).click();
  await page.getByLabel('Page title').fill('Keep this page');
  await page.getByRole('button', {name:'Grid'}).click();
  const history = page.getByRole('button', {name:'Undo'});
  await expect(history).toBeEnabled();
  // A distinct script URL forces a real update without rewriting the build under test.
  await page.evaluate(async () => { await navigator.serviceWorker.register('/sw.js?next'); });
  await peer.getByRole('button', {name:'Pages', exact:true}).click();
  await expect(peer.getByText('Update ready')).toBeVisible();
  await peer.close();
  await expect(history).toBeEnabled();
  await expect(page.getByLabel('Page title')).toHaveValue('Keep this page');
  expect(await page.evaluate(async () => (await navigator.serviceWorker.ready).waiting?.scriptURL)).toContain('?next');
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto('/');
  await expect(reopened.getByLabel('Page title')).toHaveValue('Keep this page');
  await expect(reopened.getByRole('button', {name:'Grid'})).toHaveAttribute('aria-pressed', 'true');
});
