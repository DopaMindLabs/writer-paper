import { handwriting, expect, test } from './test';

test('recovers from an export error and downloads valid SVG and PNG backups', async ({page}) => {
  await handwriting(page);
  await page.getByLabel('Page title').fill('?!');
  await page.evaluate(() => {
    const create = URL.createObjectURL;
    URL.createObjectURL = () => {
      URL.createObjectURL = create;
      throw new Error('No object URL');
    };
  });
  const open = page.getByRole('button', {name:'Export'});
  await open.click();
  await page.getByText('SVG', {exact:true}).click();
  await expect(page.getByRole('alert')).toContainText('Could not export');
  await page.getByRole('button', {name:'Close'}).click();
  for (const format of ['SVG', 'PNG']) {
    await open.click();
    await expect(page.getByRole('alert')).toBeHidden();
    const pending = page.waitForEvent('download');
    await page.getByText(format, {exact:true}).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe('Paper.' + format.toLowerCase());
    const bytes = Buffer.concat(await (await download.createReadStream()).toArray());
    if (format === 'SVG') expect(bytes.toString()).toContain('<svg');
    else expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
  }
});

test('hands an editable backup to the Capacitor share sheet through the cache', async ({page}) => {
  // Emulate just the two native bridge calls. The real plugin proxies, file
  // encoding, cache location and URI passed to Share still run in Chromium.
  const calls: {plugin:string; method:string; options:Record<string,unknown>}[] = [];
  await page.exposeFunction('nativePromise', (plugin:string, method:string, options:Record<string,unknown>) => {
    calls.push({plugin, method, options});
    return {uri:'file:///cache/backup.json'};
  });
  await page.addInitScript(() => {
    Object.assign(window, {
      androidBridge: {},
      Capacitor: {
        nativePromise: Reflect.get(window, 'nativePromise'),
        PluginHeaders:[
          {name:'Filesystem', methods:[{name:'writeFile', rtype:'promise'}]},
          {name:'Share', methods:[{name:'share', rtype:'promise'}]},
        ],
      },
    });
  });
  await handwriting(page);
  await page.getByRole('button', {name:'Export'}).click();
  await page.getByText('JSON', {exact:true}).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(calls).toMatchObject([
    {plugin:'Filesystem', method:'writeFile', options:{
      directory:'CACHE', recursive:true, path:expect.stringMatching(/\/Alpine study\.json$/),
    }},
    {plugin:'Share', method:'share', options:{files:['file:///cache/backup.json'], title:'Alpine study.json'}},
  ]);
  const data = calls[0].options.data;
  if (typeof data !== 'string') throw new Error('Missing file data');
  const backup = JSON.parse(Buffer.from(data,'base64').toString());
  expect(backup.version).toBe(1);
  expect(backup.strokes.length).toBeGreaterThan(0);
});

test('reports file reading failures before opening the native share sheet', async ({page}) => {
  await page.addInitScript(() => {
    Object.assign(window, {androidBridge:{}});
    FileReader.prototype.readAsDataURL = function () {
      this.dispatchEvent(new ProgressEvent('error'));
    };
  });
  await handwriting(page);
  await page.getByRole('button', {name:'Export'}).click();
  await page.getByText('JSON', {exact:true}).click();
  await expect(page.getByRole('alert')).toContainText('Could not export');
  await expect(page.getByRole('dialog')).toBeVisible();
});
