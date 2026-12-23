import type { Page } from '@playwright/test';
import { expect } from './test';

export async function workspace(page:Page, welcome=false) {
  await page.goto('/');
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
  if (!welcome) {
    await click('Blank canvas');
    await saved();
  }
  return {click,toggle,slide,draw,menu,button,canvas,saved};
}
