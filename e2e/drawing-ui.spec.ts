import { expect, test } from './test';
import { workspace } from './workspace';

test('marks the selected canvas and palette colours with one outline', async ({page}) => {
  const {button,click,menu}=await workspace(page);
  await menu('New canvas');
  const white=button('White');
  await expect(white).toHaveCSS('border-top-width','0px');
  await expect(white).toHaveCSS('outline','rgb(17, 17, 17) solid 2px');
  await expect(white).toHaveCSS('outline-offset','0px');
  await page.emulateMedia({colorScheme:'dark'});
  await button('Black').click();
  await expect(button('Black')).toHaveCSS('outline','rgb(245, 245, 245) solid 2px');
  await expect(white).toHaveCSS('outline-style','none');
  await page.keyboard.press('Escape');
  await click('Colour','Palettes','#e69f00');
  await expect(button('#e69f00')).toHaveCSS('outline-width','2px');
  await expect(button('#e69f00')).toHaveCSS('border-width','0px');
});

test('focuses text options with one underline', async ({page}) => {
  const {click}=await workspace(page);
  await click('Text');
  await page.getByLabel('Text to place').click();
  for (const name of ['Text to place','Typeface','Font size']) {
    const field=page.getByLabel(name,{exact:true});
    await expect(field).toBeFocused();
    await expect(field).toHaveCSS('outline-style','none');
    await expect(field).toHaveCSS('border-bottom-color','rgb(17, 17, 17)');
    await field.press('Tab');
  }
  await page.emulateMedia({forcedColors:'active'});
  await page.getByLabel('Text to place').focus();
  await expect(page.getByLabel('Text to place')).toHaveCSS('outline-width','2px');
});

test('uses one divider between adjacent rows on phones', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  const {button,click}=await workspace(page);
  await expect(page.getByRole('group',{name:'Drawing tools'})).toHaveCSS('border-top-width','1px');
  await expect(page.locator('.desk > .starters')).toHaveCSS('border-bottom-width','0px');
  await click('Eraser');
  await expect(page.getByRole('group',{name:'Tool options'})).toHaveCSS('border-bottom-width','0px');
  await click('Brush','Brush');
  await expect(button('Smudge').locator('..')).toHaveCSS('border-bottom-width','0px');
  await expect(page.getByRole('group',{name:'Stroke options'})).toHaveCSS('border-top-width','1px');
});

test('keeps native tool titles on hover', async ({page}) => {
  const {button}=await workspace(page);
  for (const name of ['Brush','Undo','Zoom in']) {
    await button(name).hover();
    await expect(button(name)).toHaveAttribute('title',name);
  }
  await expect(button('Undo')).toBeDisabled();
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
