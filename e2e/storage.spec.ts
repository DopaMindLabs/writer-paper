import { expect, reload, test } from './test';
import { workspace } from './workspace';

test('shows a recovery message for corrupt local metadata without replacing the record', async ({page}) => {
  await workspace(page);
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
  await expect(page.getByLabel('Canvas title')).toHaveCount(0);
});

test('keeps an untitled canvas intact when a backup exceeds the import limit', async ({page}) => {
  const {click,saved} = await workspace(page);
  await page.getByLabel('Canvas title').fill('');
  await saved();
  await click('Gallery');
  await page.getByLabel('Import JSON').evaluate(input => {
    if (!(input instanceof HTMLInputElement)) throw new Error('Missing file input');
    const transfer = new DataTransfer();
    transfer.items.add(new File([new ArrayBuffer(64 * 1024 * 1024 + 1)], 'large.json'));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', {bubbles:true}));
  });
  await expect(page.getByRole('alert')).toContainText('64 MB');
  await click('Close');
  await expect(page.getByLabel('Canvas title')).toHaveValue('');
});
