import { expect, reload, test } from './test';
import { workspace } from './workspace';

test('remembers Minimal and restores the standard controls from More',async ({page})=>{
  const {menu,click,button,draw,saved,slide}=await workspace(page);
  await menu('Layouts');
  await click('Left','Minimal','Use Minimal');
  await reload(page);
  const tools=page.getByRole('group',{name:'Drawing tools'});
  await expect(tools.getByRole('button')).toHaveCount(4);
  await expect(page.getByLabel('Canvas title')).toHaveCount(0);
  await click('Pen','Pencil');
  await slide('Size','Opacity');
  await expect(page.getByRole('img',{name:'Stroke at this size and opacity'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button('Pen')).toBeFocused();
  await draw();
  await click('Undo','More','Redo','More','Layers','Close');
  await menu('Layouts');
  await click('Painting','Use Painting','Smudge');
  await expect(button('Smudge')).toHaveAttribute('aria-pressed','true');
  await click('Pick colour');
  await page.getByLabel('Drawing surface').click();
  await menu('Layouts');
  await click('Change buttons','Close');
  await menu('Arrange buttons');
  await click('Close');
  await menu('Layouts');
  await click('Standard','Use Standard');
  await expect(button('Size and opacity')).toBeVisible();
  await saved();
});

test('sets canvas dimensions, reuses a saved layer and shares chosen layers',async ({page})=>{
  const {menu,click,button,draw,saved,toggle}=await workspace(page);
  await menu('Canvas size');
  await page.getByRole('spinbutton',{name:/Width/}).fill('800');
  await page.getByRole('spinbutton',{name:/Height/}).fill('500');
  await page.getByText('Paper settings',{exact:true}).click();
  await click('Grid','Blue lines');
  await toggle('Snap to the lines','Show in exports');
  await click('Apply');
  await draw();
  await saved();
  await menu('Elements');
  await click('Save layer as element');
  await expect(button('Ink')).toBeVisible();
  await reload(page);
  await menu('Canvas size');
  await page.getByText('Paper settings',{exact:true}).click();
  await expect(page.getByRole('switch',{name:'Snap to the lines'})).toBeChecked();
  await click('Close');
  await click('Layers','Elements','Layers','Elements','Ink');
  await saved();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'share',{value:async (data:ShareData)=>{
      document.title=data.files?.[0].name ?? '';
    }});
  });
  await click('Export','Chosen layers');
  const layers=page.getByRole('checkbox');
  await expect(layers).toHaveCount(2);
  await layers.first().check();
  await layers.last().uncheck();
  await layers.last().check();
  await expect(page.getByText('800 × 500 px')).toBeVisible();
  await click('Share');
  await expect(page).toHaveTitle('Untitled.png');
});

test('changes the ruler, draws to a guide and removes it',async ({page})=>{
  const {click,draw}=await workspace(page);
  const guide=async (name:string)=>{
    await click('Guides');
    await page.getByRole('menuitem',{name,exact:true}).click();
  };
  for (const name of ['Straight ruler','French curve','Curved ruler','Ellipse','One-point perspective',
    'Two-point perspective','Three-point perspective','Fisheye perspective']) {
    await guide(name);
    await expect(page.locator('.artboard > svg')).toBeVisible();
  }
  await draw();
  await guide('Fisheye perspective');
  await expect(page.locator('.artboard > svg')).toHaveCount(0);
});

test('stops a time-lapse export and downloads the recording at real speed',async ({page})=>{
  const {click,draw,menu,toggle,button}=await workspace(page);
  await draw();
  await menu('Time-lapse');
  await toggle('Keep recording');
  await click('30 seconds','Export video','Stop export');
  await expect(button('Export video')).toBeEnabled();
  await click('Real time');
  const download=page.waitForEvent('download');
  await click('Export video');
  expect((await download).suggestedFilename()).toBe('Untitled.webm');
});

test('tags, moves and exports a selection, then undoes removal of the open canvas',async ({page})=>{
  const {click,button,menu,saved}=await workspace(page);
  await menu('Duplicate');
  await saved();
  await click('Gallery');
  const select=async ()=>click('Select several',/^Untitled Today ·/,/^Untitled copy Today ·/);
  await select();
  await click('Tags');
  await page.getByLabel('Tag',{exact:true}).fill('Sky');
  await click('Apply');
  await expect(button('Sky 2')).toBeVisible();
  await select();
  await click('Move to album');
  await page.getByLabel('Album',{exact:true}).fill('Studies');
  await click('Apply');
  await expect(button('Studies 2')).toBeVisible();
  await click('Select several',/^Untitled copy /);
  const download=page.waitForEvent('download');
  await click('Export');
  expect((await download).suggestedFilename()).toBe('Untitled copy.json');
  await select();
  await click('Delete');
  await expect(page.getByRole('status')).toContainText('2 canvases deleted');
  await click('Undo');
  await expect(button('Sky 2')).toBeVisible();
  await click('Close');
  await expect(page.getByLabel('Canvas title')).toHaveValue('Untitled copy');
});
