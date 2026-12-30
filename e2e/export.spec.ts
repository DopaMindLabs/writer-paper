import { parseDrawing } from '@dopamindlabs/writer-paper/drawing';
import { expect, test } from './test';
import { workspace } from './workspace';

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
  const {click,draw,saved} = await workspace(page);
  await draw();
  await saved();
  await click('Export',/^Paper file/,'Export');
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(calls).toMatchObject([
    {plugin:'Filesystem', method:'writeFile', options:{
      directory:'CACHE', recursive:true, path:expect.stringMatching(/\/Untitled\.json$/),
    }},
    {plugin:'Share', method:'share', options:{files:['file:///cache/backup.json'], title:'Untitled.json'}},
  ]);
  const data = calls[0].options.data;
  if (typeof data !== 'string') throw new Error('Missing file data');
  const backup = parseDrawing(Buffer.from(data,'base64').toString());
  expect(backup.frames[0].layers[0].marks).toHaveLength(1);
});

test('reports file reading failures before opening the native share sheet', async ({page}) => {
  await page.addInitScript(() => {
    Object.assign(window, {androidBridge:{}});
    FileReader.prototype.readAsDataURL = function () {
      this.dispatchEvent(new ProgressEvent('error'));
    };
  });
  const {click} = await workspace(page);
  await click('Export',/^Paper file/,'Export');
  await expect(page.getByRole('alert')).toContainText('Could not export');
  await expect(page.getByRole('dialog')).toBeVisible();
});
