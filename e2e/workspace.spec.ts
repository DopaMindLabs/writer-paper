import { expect, reload, test, track, flush } from './test';
import { workspace } from './workspace';

test('opens directly on the butterfly and keeps the first mark through reload', async ({page}) => {
  const {draw,saved,click} = await workspace(page,true);
  await expect(page.getByText('Draw the other half')).toBeVisible();
  await click('Another drawing');
  await expect(page.getByText('Draw the other half')).toBeVisible();
  await draw();
  await saved();
  await reload(page);
  await expect(page.getByLabel('Canvas title')).toHaveValue('Butterfly');
  await click('Layers');
  await expect(page.getByRole('button',{name:'Butterfly',exact:true})).toBeVisible();
});

test('organises, searches, copies and removes canvases alongside handwriting', async ({page}) => {
  test.slow();
  const {click,menu,button,draw,saved} = await workspace(page);
  await click('Another one','Blot','Blank','Circles','Another one','Picture','Close');
  await page.getByLabel('Template').selectOption({label:'Comic page'});
  await menu('Rename');
  await page.getByLabel('Name',{exact:true}).fill('Panels');
  await click('Apply');
  await click('Text');
  await page.getByLabel('Text to place').fill('Diagram');
  await draw();
  await menu('Tags');
  await page.getByLabel('Album').fill('Journal');
  await page.getByLabel('Tags, separated by commas').fill('tags, Study, study');
  await click('Apply');
  await saved();
  await menu('Duplicate');
  await saved();
  await menu('Gallery');
  await click('Sort','Sort',/^Journal 1/,/^study 1/);
  const search = page.getByLabel('Search',{exact:true});
  await search.fill('missing');
  await expect(page.getByText(/No matching/)).toBeVisible();
  await search.fill('Diagram');
  await expect(button(/^Panels /)).toHaveCount(1);
  await search.fill('Panels');
  await click('Clear search',/^All canvases 2/);
  await page.getByLabel('Import JSON').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await expect(page.getByText(/Could not open bad/)).toBeVisible();
  await click('Dismiss','Select several',/^Panels Today ·/,'Delete');
  await expect(page.getByRole('status')).toContainText('deleted');
  await click('Undo');
  await expect(button(/^Panels /)).toHaveCount(2);
  await click('Select several',/^Panels Today ·/,'Delete');
  await expect(button(/^Panels /)).toHaveCount(1);
  await click('Select several',/^Panels copy /,'Duplicate');
  await click(/^Panels copy copy /);
  await saved();
  await click('Gallery','New tag','Close','Gallery','New album','Close','Gallery','Preferences','Close');
  await menu('Tags');
  await click('Close');
  await saved();
  await click('Gallery','Gallery options','See a sample','Pages','New drawing');
  await saved();
  await click('Gallery','Alpine study','Pages','Drawing');
  await saved();
  await click('Gallery','Gallery options','New handwriting page');
  await expect(page.getByLabel('Page title')).toBeVisible();
});

test('applies preferences to new canvases and remembers them on a tablet', async ({browser}) => {
  const page = await browser.newPage({viewport:{width:1024,height:820},hasTouch:true});
  await track(page);
  const {click,toggle,slide,menu,button,saved} = await workspace(page);
  await menu('Preferences');
  await click('Ruled','Green lines','Blot');
  await slide('Spacing','Strength');
  await toggle('Scale with the canvas','Snap to the lines','Show in exports');
  await click('Buttons and menus','Left','Move Text earlier','Remove Fill','Add Fill');
  await toggle('Hide while drawing');
  await click('Pen and touch');
  await toggle('Draw with the pen only','Show brush outline');
  await page.getByLabel('Pen button').selectOption('Pick colour');
  await click('Close');
  await menu('New canvas');
  await expect(button('Ruled')).toHaveAttribute('aria-pressed','true');
  await click(/^Screen /,'Portrait','Landscape');
  await page.getByLabel('Unit').selectOption('mm');
  await expect(button('Create')).toBeDisabled();
  await page.getByLabel('Width',{exact:true}).fill('120');
  await page.getByLabel('Height',{exact:true}).fill('90');
  await page.getByLabel(/Resolution/).fill('96');
  await click('Cream','Dots','Create');
  await saved();
  await reload(page);
  await expect(page.getByRole('main')).toHaveAttribute('data-hand','Left');
  await click('Layers');
  await expect(page.getByRole('listitem').filter({has:page.getByRole('button',{name:/ options$/})})).toHaveCount(2);
  await flush(page);
  await page.close();
});

test('runs a timed focus session and restores the tools afterwards', async ({page}) => {
  await page.clock.install();
  const {click,menu,button,toggle} = await workspace(page);
  await menu('Focus');
  await page.getByLabel('One thing to draw').fill('An apple');
  await click('15 min','Select','Layers','Colour');
  await toggle('Fade the other layers');
  await click('Start');
  await expect(button('Colour')).toHaveCount(0);
  await expect(page.getByText('An apple')).toBeVisible();
  await page.clock.fastForward('15:01');
  await click('10 more min');
  await page.clock.fastForward('10:01');
  await click('Stop here');
  await expect(button('Colour')).toBeVisible();
  await menu('Focus');
  await page.getByLabel('One thing to draw').fill('Sketch');
  await click('No limit','Start','End focus');
});

test('plays and edits frames and exports just the requested layers', async ({page}) => {
  test.slow();
  const {click,button,draw,menu,toggle,saved} = await workspace(page);
  await click('Gallery','New canvas','Flipbook',/^Screen /);
  await page.getByLabel('Width',{exact:true}).fill('500');
  await page.getByLabel('Height',{exact:true}).fill('400');
  await click('Create');
  await draw();
  await click('Duplicate frame','Show frames before and after','New frame','First frame','Last frame');
  await click('Slower','Faster','First frame','Play','Pause','Loop','First frame','Play');
  await expect(button('Frame 3')).toHaveAttribute('aria-current','true');
  await click('Delete frame','Layers','New layer','Close');
  await draw();
  await click('Export','2×','Chosen layers');
  await toggle('Clear background','Leave out traced pictures');
  await click('Whole drawing',/^PDF /);
  await toggle('All frames');
  const pending = page.waitForEvent('download');
  await click('Export');
  expect((await pending).suggestedFilename()).toMatch(/\.pdf$/);
  await saved();
  await menu('Flipbook');
  await expect(button('Frame 1')).toHaveCount(0);
  await menu('Flipbook');
  await click('Gallery');
  await expect(page.getByRole('img',{name:'Flipbook'})).toBeVisible();
});

test('zooms, pans, mirrors, enters full screen and finds tools with keyboard and mouse', async ({page}) => {
  const {click,button,menu,draw,canvas} = await workspace(page);
  await draw();
  await click('Zoom out','80%, back to 100%','Zoom in','Fit canvas','Full screen','Exit full screen');
  await menu('Flip view');
  await expect(canvas.locator('..')).toHaveAttribute('style',/scale\(-1/);
  await menu('Move canvas');
  await draw();
  await page.keyboard.press('Control+0');
  await page.keyboard.press('b');
  await page.keyboard.down('Space');
  await draw();
  await page.keyboard.up('Space');
  await canvas.dispatchEvent('wheel',{deltaY:-1,ctrlKey:true});
  await expect(button('125%, back to 100%')).toBeVisible();
  await canvas.dispatchEvent('wheel',{deltaY:1,metaKey:true});
  for (const key of ['Control+1','Control+z','Control+Shift+z','i','Escape','f','f','Control+k']) {
    await page.keyboard.press(key);
  }
  await expect(page.getByRole('dialog',{name:'gallery'})).toBeVisible();
  await page.keyboard.press('Escape');
  await click('More');
  const input = page.getByLabel('Find a tool');
  await input.fill('unknown');
  await expect(page.getByText(/Nothing called/)).toBeVisible();
  await input.clear();
  await page.getByRole('menuitem',{name:'Rename'}).focus();
  for (const key of ['ArrowUp','ArrowDown','ArrowDown','ArrowUp','End','Home','x']) await page.keyboard.press(key);
  await page.mouse.click(10,12);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('offers compact options and imports pictures on the phone', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  const {click,menu,saved,canvas,button} = await workspace(page,true);
  await click('Scan a sketch');
  const input = page.getByLabel('Choose picture');
  await input.setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('bad')});
  await expect(page.getByRole('alert')).toBeVisible();
  const file = {name:'tiny.png',mimeType:'image/png',buffer:await canvas.screenshot()};
  await input.setInputFiles(file);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await saved();
  await click('More','Adjust','Close','More','Full screen');
  await click('Exit full screen','More tools','Annotate','Add picture','Annotate');
  await input.setInputFiles(file);
  await expect(button('Number')).toBeVisible();
  await menu('Add picture');
  await click('Image');
  await input.setInputFiles(file);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await saved();
  await click('Gallery','New canvas');
  await expect(button(/^Screen/)).toBeVisible();
  await click('Close');
});

test('can export or retry after a failed save without losing the open canvas', async ({page}) => {
  const {click,saved} = await workspace(page);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = put;
      throw new DOMException('Full','QuotaExceededError');
    };
  });
  await page.getByLabel('Canvas title').fill('Recovery');
  await click('Gallery');
  await expect(page.getByRole('alert')).toBeVisible();
  await click('Export','Close','Try again');
  await saved();
  await reload(page);
  await expect(page.getByLabel('Canvas title')).toHaveValue('Recovery');
});

test('keeps unsaved settings in memory and lets a failed export be retried', async ({page}) => {
  const {click,menu,saved,draw,button} = await workspace(page);
  await page.evaluate(() => {
    const store = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      Storage.prototype.setItem = store;
      throw new DOMException('Full','QuotaExceededError');
    };
  });
  await menu('Preferences');
  await click('Grid','Close');
  await expect(page.getByRole('alert')).toContainText('Preferences could not be saved');
  await menu('New canvas');
  await expect(button('Grid')).toHaveAttribute('aria-pressed','true');
  await click('Clear','Create');
  await saved();
  await menu('Annotate');
  await click('Number');
  await draw();
  await click('Adjust','Apply');
  await page.getByLabel('Canvas title').clear();
  await saved();
  await click('Gallery');
  await expect(button(/^Untitled/).first()).toBeVisible();
  await click('Close','Export');
  await page.evaluate(() => {
    const encode = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function () {
      HTMLCanvasElement.prototype.toDataURL = encode;
      throw new Error('Image encoding failed');
    };
  });
  await click('Export');
  await expect(page.getByRole('alert')).toContainText('Could not export this file');
  const pending = page.waitForEvent('download');
  await click(/^Paper file/,'Try again');
  expect((await pending).suggestedFilename()).toEqual('Paper.json');
});
