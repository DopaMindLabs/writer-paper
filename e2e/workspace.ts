import type { Page } from '@playwright/test';
import { parseDrawing } from '@dopamindlabs/writer-paper/drawing';
import { expect } from './test';

/** Finds the controls of a drawing that is already open. */
export function controls(page:Page) {
  const button = (name:string | RegExp) => page.getByRole('button',{name,exact:typeof name==='string'});
  const click = async (...names:(string | RegExp)[]) => {
    for (const name of names) await button(name).last().click();
  };
  const toggle = async (...names:string[]) => {
    for (const name of names) await page.getByRole('switch',{name,exact:true}).click();
  };
  const saved = async () => {
    await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
    await expect(page.getByText("Couldn't save your last changes")).toHaveCount(0);
    await expect(page.getByText('Saved',{exact:true})).toHaveCount(0);
  };
  const menu = async (name:string) => {
    await click('More');
    await page.getByRole('menuitem',{name,exact:true}).click();
  };
  const slide = async (...names:string[]) => {
    for (const name of names) await page.getByRole('slider',{name,exact:true}).last().press(name === 'Opacity' ? 'PageDown' : 'PageUp');
  };
  const canvas = page.getByLabel('Drawing surface');
  // The drawing is on the first canvas. New ink and the selection are on the second.
  const [pixels,overlay] = [canvas.locator('canvas').first(),canvas.locator('canvas').last()];
  async function draw(from=0.35,to=0.55) {
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    if (!box) throw new Error('Missing canvas');
    await page.mouse.move(box.x+from*box.width,box.y+from*box.height);
    await page.mouse.down();
    await page.mouse.move(box.x+to*box.width,box.y+to*box.height,{steps:4});
    await page.mouse.up();
    await expect(page.getByText(/Could not draw/)).toHaveCount(0);
  }
  const openOffline = async () => {
    await click('Gallery','Gallery options');
    return page.getByRole('region',{name:'Offline access'});
  };
  const exportPaper = async () => {
    await click('Export',/^Paper file/);
    const pending = page.waitForEvent('download');
    await page.getByRole('dialog').getByRole('button',{name:'Export',exact:true}).click();
    const file = await pending;
    const bytes = await (await file.createReadStream()).toArray();
    return {name:file.suggestedFilename(),drawing:parseDrawing(Buffer.concat(bytes).toString())};
  };
  return {click,toggle,slide,draw,menu,button,canvas,pixels,overlay,saved,openOffline,exportPaper};
}

export async function workspace(page:Page, welcome=false) {
  await page.goto('/');
  const tools = controls(page);
  if (!welcome) {
    await tools.click('Blank canvas');
    await tools.saved();
  }
  return tools;
}
