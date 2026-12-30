import type { Locator } from '@playwright/test';
import { expect, reload, test } from './test';
import { workspace } from './workspace';

async function bounds(locator: Locator) {
  const box=await locator.boundingBox();
  if (!box) throw new Error('Missing bounds for '+locator.toString());
  return box;
}

test('keeps pickers and options beside the toolbar when the layout or drawing hand changes',async ({page})=>{
  await page.setViewportSize({width:650,height:500});
  const {menu,click,button}=await workspace(page);
  const tools=page.getByRole('group',{name:'Drawing tools'});
  const panel=page.getByRole('dialog');
  const options=page.getByRole('group',{name:'Tool options'});
  const header=await bounds(page.locator('.paper-header'));
  for (const [layout,hand,side] of [
    ['Sketching','Right','left'], ['Painting','Right','right'], ['Sketching','Left','right'],
    ['Diagrams','Right','top'], ['Standard','Right','bottom'],
  ] as const) {
    await menu('Layouts');
    await click(hand,layout,'Use '+layout);
    const pickers=layout==='Painting'?['Brush','Size and opacity']:['Brush','Size and opacity','Colour'];
    for (const name of [...pickers,'Fill']) {
      await click(name);
      const popup=name==='Fill'?options:panel;
      await expect(popup).toBeInViewport({ratio:1});
      const bar=await bounds(tools);
      const trigger=await bounds(button(name));
      const box=await bounds(popup);
      expect(box.y).toBeGreaterThanOrEqual(header.y+header.height);
      if (side==='top') {
        const zoom=await bounds(page.getByRole('group',{name:'Zoom',exact:true}));
        expect(zoom.y).toBeGreaterThan(bar.y+bar.height);
      }
      const gaps={
        left:box.x-bar.x-bar.width, right:bar.x-box.x-box.width,
        top:box.y-bar.y-bar.height, bottom:bar.y-box.y-box.height,
      };
      expect(gaps[side],layout+' '+name).toBeGreaterThan(0);
      expect(gaps[side],layout+' '+name).toBeLessThanOrEqual(16);
      const vertical=side==='left'||side==='right';
      const centre=vertical?trigger.y+trigger.height/2:trigger.x+trigger.width/2;
      const start=vertical?box.y:box.x;
      expect(centre).toBeGreaterThanOrEqual(start);
      expect(centre).toBeLessThanOrEqual(start+(vertical?box.height:box.width));
      if (name!=='Fill') await page.keyboard.press('Escape');
    }
  }
});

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
  await click('Change buttons','Back');
  await menu('Arrange buttons');
  await click('Back');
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
