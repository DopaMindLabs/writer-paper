import { expect, test } from './test';
import { workspace } from './workspace';

test('labels tools after two seconds of hover and immediately on keyboard focus', async ({page}) => {
  const {button,click}=await workspace(page);
  const tip=page.getByRole('tooltip');
  await page.clock.install({time:new Date('2026-01-01T10:00:00Z')});
  await page.clock.pauseAt(new Date('2026-01-01T10:00:01Z'));
  await button('Brush').hover();
  await page.clock.fastForward(1999);
  await expect(tip).toHaveCount(0);
  await page.clock.fastForward(1);
  await expect(tip).toHaveText('Brush');
  await tip.hover();
  await expect(tip).toBeVisible();
  for (const name of ['Undo','Zoom in']) {
    await button(name).hover();
    await expect(tip).toHaveCount(0);
    await page.clock.fastForward(2000);
    await expect(tip).toHaveText(name);
    await expect(tip).toBeInViewport({ratio:1});
  }
  await button('Brush').focus();
  await page.keyboard.press('ArrowRight');
  await expect(tip).toHaveText('Eraser');
  await page.keyboard.press('Escape');
  await expect(tip).toHaveCount(0);
  await expect(button('Eraser')).toBeFocused();
  await click('Gallery');
  await button('Sort').hover();
  await page.clock.fastForward(2000);
  await expect(tip).toHaveText('Sort');
  await expect(tip).toBeInViewport({ratio:1});
  await page.keyboard.press('Escape');
  await expect(tip).toHaveCount(0);
  await expect(button('Sort')).toBeVisible();
});

test('keeps desktop controls below the page and the drawing still during the first stroke', async ({page}) => {
  await page.setViewportSize({width:1440,height:880});
  const {button,canvas,click,saved}=await workspace(page);
  const tools=page.getByRole('group',{name:'Drawing tools'});
  const before=await canvas.boundingBox();
  const bar=await tools.boundingBox();
  if (!before || !bar) throw new Error('Missing canvas or toolbar');
  expect(bar.y).toBeGreaterThan(before.y+before.height);
  await page.mouse.move(before.x+100,before.y+100);
  await page.mouse.down();
  expect(await canvas.boundingBox()).toEqual(before);
  await page.mouse.up();
  await saved();
  await expect(page.getByRole('group',{name:'Start with'})).toBeHidden();
  await button('Brush').focus();
  await page.keyboard.press('ArrowRight');
  await expect(button('Eraser')).toBeFocused();
  await click('Colour');
  const wheel=page.getByRole('dialog',{name:'colour'});
  await expect(wheel).toBeInViewport();
  const hue=page.getByRole('slider',{name:'Hue'});
  await hue.press('ArrowRight');
  await expect(hue).toHaveAttribute('aria-valuenow','5');
  await page.getByRole('slider',{name:'Shade'}).press('ArrowRight');
  await expect(page.getByLabel('Hex')).not.toHaveValue('#161616');
  await page.keyboard.press('Escape');
  await expect(button('Colour')).toBeFocused();
});

test('keeps phone gallery filters reachable above the tiles', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  const {click,button,menu,saved}=await workspace(page);
  await menu('Tags');
  await page.getByLabel('Album').fill('Life drawing');
  await click('Apply');
  await saved();
  await click('Gallery');
  await expect(button('New canvas')).toBeInViewport();
  await click('Albums and tags',/^Life drawing 1/);
  await expect(button('Albums and tags')).toHaveAttribute('aria-pressed','false');
  await expect(page.getByRole('heading',{name:'Life drawing'})).toBeVisible();
  await expect(button(/^Untitled /)).toBeInViewport();
  await click('More','Close','Brush');
  await expect(page.getByRole('dialog',{name:'brushes'})).toBeInViewport();
  await click('Find a brush');
  await page.getByLabel('Search brushes').fill('nonexistent');
  await expect(page.getByText(/No brush by that name/)).toBeVisible();
});
