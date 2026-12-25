import type { Page } from '@playwright/test';
import { handwriting, expect, reload, test } from './test';

function button(page: Page, name: string) {
  return page.getByRole('button', {name, exact:true});
}

async function newPage(page: Page) {
  await handwriting(page);
  await button(page, 'New page').click();
  await expect(page.getByRole('main')).toHaveAttribute('aria-busy','false');
}

test('customises a brush, lassos a stroke and restores deleted ink', async ({page}) => {
  await newPage(page);
  const click = (name: string) => button(page, name).click();
  await click('Pencil');
  await page.getByLabel('Custom colour').fill('#1a2b3c');
  await page.getByLabel('Brush width').press('End');
  await expect(page.getByText('32 px')).toBeVisible();
  await click('Highlighter');
  await click('Pencil');
  await expect(page.getByLabel('Custom colour')).toHaveValue('#1a2b3c');
  await click('Finger drawing');
  await expect(button(page, 'Finger drawing')).toHaveAttribute('aria-pressed', 'false');
  await page.mouse.move(450, 300);
  await page.mouse.down();
  await page.mouse.move(650, 400, {steps:12});
  await page.mouse.up();
  await click('Eraser');
  await expect(page.getByLabel('Brush width')).toBeHidden();
  await click('Select');
  const remove = button(page, 'Delete selection');
  await expect(remove).toBeDisabled();
  await page.mouse.move(380, 240);
  await page.mouse.down();
  for (const [x,y] of [[730,240], [730,480], [380,480], [380,240]]) {
    await page.mouse.move(x, y, {steps:6});
  }
  await page.mouse.up();
  await remove.click();
  await expect(remove).toBeDisabled();
  await click('Undo');
  await expect(button(page, 'Redo')).toBeEnabled();
  await click('Pan');
  await click('Zoom in');
  await expect(button(page, 'Reset zoom')).toHaveText('125%');
  await click('Zoom out');
  await click('Fit drawing');
  await expect(button(page, 'Reset zoom')).not.toHaveText('100%');
  await click('Reset zoom');
  await expect(button(page, 'Reset zoom')).toHaveText('100%');
  await click('Export');
  const pending = page.waitForEvent('download');
  await page.getByText('JSON', {exact:true}).click();
  const stream = await (await pending).createReadStream();
  const json = JSON.parse(Buffer.concat(await stream.toArray()).toString());
  expect(json.strokes).toMatchObject([{brush:'pencil', style:{color:'#1a2b3c', width:32}}]);
});

test('rejects invalid imports and keeps pages on cancellation or deletion failure', async ({page}) => {
  await handwriting(page);
  await button(page, 'Pages').click();
  const dialog = page.getByRole('dialog');
  await expect(button(page, 'Delete Alpine study')).toBeDisabled();
  await page.getByLabel('Import JSON').setInputFiles({
    name:'broken.json', mimeType:'application/json', buffer:Buffer.from('{}'),
  });
  await expect(dialog.getByRole('alert')).toContainText('valid Paper');
  await button(page, 'Close').click();
  await button(page, 'Pages').click();
  await expect(dialog.getByRole('alert')).toBeHidden();
  await dialog.getByRole('button', {name:'New page'}).click();
  await expect(page.getByLabel('Page title')).toHaveValue('Untitled');
  await button(page, 'Pages').click();
  await button(page, 'Delete Alpine study').click();
  await button(page, 'Cancel').click();
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.delete;
    IDBObjectStore.prototype.delete = function () {
      IDBObjectStore.prototype.delete = original;
      throw new DOMException('Write unavailable', 'ReadOnlyError');
    };
  });
  await button(page, 'Delete Alpine study').click();
  await button(page, 'Delete').click();
  await expect(dialog.getByRole('alert')).toContainText('Could not delete');
  await button(page, 'Delete').click();
  await expect(button(page, 'Delete Untitled')).toBeDisabled();
  await page.keyboard.press('Escape');
  await reload(page);
  await expect(page.getByLabel('Page title')).toHaveValue('Untitled');
});

test('retries a failed save and recovers the new title after reopening', async ({page}) => {
  await newPage(page);
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = original;
      throw new DOMException('Storage full', 'QuotaExceededError');
    };
  });
  await page.getByLabel('Page title').fill('Recovery');
  await page.getByRole('button', {name:'Try again'}).click();
  await expect(page.getByRole('main')).toHaveAttribute('aria-busy','false');
  await reload(page);
  await expect(page.getByLabel('Page title')).toHaveValue('Recovery');
});

test('shows a recovery message for corrupt local metadata without replacing the record', async ({page}) => {
  await newPage(page);
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open('writer-paper');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const tx = db.transaction('pages', 'readwrite');
    tx.objectStore('pages').put({title:null, modified:0}, 'broken');
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });
  await reload(page);
  await expect(page.getByRole('alert')).toContainText('Unable to open your pages');
  await expect(page.getByLabel('Page title')).toHaveCount(0);
});

test('keeps an untitled page intact when a backup exceeds the import limit', async ({page}) => {
  await handwriting(page);
  await page.getByLabel('Page title').fill('');
  await expect(page.getByRole('main')).toHaveAttribute('aria-busy','false');
  await button(page, 'Pages').click();
  await page.getByLabel('Import JSON').evaluate(input => {
    if (!(input instanceof HTMLInputElement)) throw new Error('Missing file input');
    const transfer = new DataTransfer();
    transfer.items.add(new File([new ArrayBuffer(64 * 1024 * 1024 + 1)], 'large.json'));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', {bubbles:true}));
  });
  await expect(page.getByRole('alert')).toContainText('64 MB');
  await button(page, 'Untitled').click();
  await expect(page.getByLabel('Page title')).toHaveValue('');
});

test('allows an editable backup when a canvas redraw fails', async ({page}) => {
  await handwriting(page);
  await expect(button(page, 'Zoom in')).toBeVisible();
  await page.evaluate(() => {
    const original = CanvasRenderingContext2D.prototype.resetTransform;
    CanvasRenderingContext2D.prototype.resetTransform = function () {
      CanvasRenderingContext2D.prototype.resetTransform = original;
      throw new Error('Lost drawing context');
    };
  });
  await button(page, 'Zoom in').click();
  await expect(page.getByText('Drawing error')).toBeVisible();
  await button(page, 'Export').click();
  const pending = page.waitForEvent('download');
  await page.getByText('JSON', {exact:true}).click();
  const stream = await (await pending).createReadStream();
  expect(JSON.parse(Buffer.concat(await stream.toArray()).toString()).strokes.length).toBeGreaterThan(0);
});
