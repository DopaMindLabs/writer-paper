import { expect, test, track, flush } from './test';
import { workspace } from './workspace';

test('places shapes, fills, styled text and annotations and switches back to ink', async ({page}) => {
  test.slow();
  const {click,button,menu,draw,saved} = await workspace(page);
  await click('Shapes','Rectangle','Keep square','Draw with current brush');
  await draw();
  await click('Draw with current brush','Ellipse','Fill inside');
  await draw(0.2,0.3);
  await click('Fill','Straight gradient','Look at all layers');
  await page.getByLabel('End colour').fill('#cc9988');
  await draw();
  for (const type of ['Round gradient','Flat colour']) {
    await click(type);
    await draw();
  }
  await click('Text','Bold','Italic','Underline');
  await draw();
  await expect(page.getByRole('alert')).toContainText('Type some text');
  await page.getByLabel('Text to place').fill('Orbit');
  await page.getByLabel('Typeface').selectOption('Caveat');
  await page.getByLabel('Font size').fill('44');
  await draw();
  await menu('Annotate');
  await click('Box');
  await draw();
  await click('Draw around');
  await draw();
  await click('Add picture','Close','Eraser','Soft edge');
  await draw();
  await click('Hard edge');
  await draw();
  await click('Whole strokes');
  await draw();
  await saved();
  await expect(button('Undo')).toBeEnabled();
});

test('combines selections and transforms or cuts only the selected marks', async ({page}) => {
  const {click,button,draw,canvas} = await workspace(page);
  await draw(0.22,0.29);
  await draw(0.52,0.61);
  await click('Select');
  await draw(0.82,0.9);
  await click('Rectangle');
  await draw(0.15,0.35);
  await click('Add to selection');
  await draw(0.4,0.7);
  await click('Take from selection');
  await draw(0.15,0.35);
  await click('Take from selection','Duplicate','Invert','Done','Ellipse');
  await draw(0.13,0.76);
  await click('Cut','Paste');
  for (const action of ['Flip across','Flip down','Resize','Delete']) await click('Invert',action);
  await click('Undo','Similar colour');
  await draw();
  await expect(button('Done')).toBeVisible();
  await draw(0.34,0.39);
  await click('Invert','Crop canvas to this');
  await expect(canvas).not.toHaveAttribute('width','1200');
});

test('edits a brush, saves a copy and paints with it', async ({page}) => {
  const {click,button,slide,draw,toggle} = await workspace(page);
  await click('Brush','Find a brush');
  await page.getByLabel('Search brushes').fill('absent');
  await expect(page.getByText(/No brush by/)).toBeVisible();
  await page.getByLabel('Search brushes').fill('graphite');
  await click('Graphite 2B','Find a brush','Steady','Snap angles');
  await slide('Steadiness');
  await click('Edit Graphite 2B','Reset','Flat');
  await slide('Size','Rotation','Flow','Hardness','Spacing','Roundness');
  await toggle('Turn with the stroke');
  await click('Texture','Wood');
  await slide('Scale','Depth');
  await toggle('Invert texture');
  await click('Pen');
  await toggle('Size','Size','Tilt widens the stroke','Barrel turn rotates the brush');
  await click('Variation');
  await slide('Angle');
  await click('Duplicate','My brushes','Brush 1');
  await expect(button('Brush 1')).toHaveAttribute('aria-pressed','true');
  await click('Edit Brush 1','Reset','Close','Size and opacity');
  await slide('Opacity');
  await draw();
  await expect(button('Undo')).toBeEnabled();
});

test('mixes and samples colours, saves a palette and applies layer adjustments', async ({page}) => {
  const {click,button,slide,draw,canvas} = await workspace(page);
  await draw();
  await click('Colour');
  await page.getByRole('group',{name:'Recent colours'}).getByRole('button').first().click();
  for (const name of ['Hue','Shade']) {
    const area = page.getByRole('slider',{name});
    await area.click({position:{x:name==='Hue' ? 116 : 12,y:14}});
    await area.press('ArrowUp');
    await area.press('Home');
  }
  await page.getByLabel('Hex').fill('bad');
  await page.getByLabel('Hex').press('Tab');
  await click('Random colour','Sliders');
  await slide('Red','Blue','Saturation','Lightness','Hue');
  await click('HSV');
  await slide('Brightness');
  await click('Harmony','Near');
  await page.getByRole('group',{name:'Related colours'}).getByRole('button').last().click();
  await click('Palettes','New palette',/^Add Palette \d+ to favourites/,'Favourites');
  await page.getByRole('dialog').getByRole('button',{name:/^#/}).first().click();
  await click('Pick colour');
  await canvas.click({position:{x:100,y:50}});
  await expect(button('Colour')).toHaveAttribute('title',/ffffff/i);
  await click('Adjust','Greyscale','Greyscale','Reset','Shadows');
  await slide('Cyan to red','Hue');
  await click('Invert','Apply','Adjust','Close');
  await expect(button('Undo')).toBeEnabled();
});

test('configures guides and symmetry and edits the active layer independently', async ({page}) => {
  const {click,toggle,slide,draw,button} = await workspace(page);
  await click('Guides','Grid');
  await slide('Spacing','Strength');
  await toggle('Scale with the canvas');
  await page.getByRole('menuitem',{name:'Symmetry'}).click();
  await click('Vertical','Vertical','Both','Guides');
  await draw();
  await click('Layers','New layer','Ink','Lock transparency','Lock layer','Ink options');
  await page.getByRole('menuitem',{name:'Clear'}).click();
  await expect(page.getByRole('alert')).toContainText('possible');
  await click('Close','Adjust');
  await expect(page.getByRole('alert')).toContainText('Unlock');
  await click('Layers','Lock layer','Lock transparency');
  await page.getByLabel('Blend').selectOption('Multiply');
  await slide('Opacity');
  const edit = async (layer:string, name:string) => {
    await click(layer+' options');
    await page.getByRole('menuitem',{name}).click();
  };
  for (const name of ['Move up','Clip to layer below','Flip across','Flip down','Move down','Duplicate']) {
    await edit('Ink',name);
  }
  await edit('Ink copy','Join marks');
  await click('Layer 2');
  await edit('Layer 2','Clear');
  await edit('Layer 2','Delete');
  await expect(button('Layer 2')).toHaveCount(0);
  await click('Close');
});

test('uses layer and size shortcuts and saves just a selection', async ({page}) => {
  test.slow();
  const {draw,click,button,saved} = await workspace(page);
  await draw();
  await page.keyboard.press('Control+e');
  await expect(page.getByRole('alert')).toContainText('editable layer');
  for (const key of [']','[','3','0','Control+j','Control+e']) await page.keyboard.press(key);
  await saved();
  await click('Layers');
  await expect(page.getByRole('listitem').filter({has:page.getByRole('button',{name:/ options$/})})).toHaveCount(1);
  await click('Close');
  await draw(0.7,0.78);
  await click('Select','Rectangle');
  await draw(0.62,0.79);
  await expect(button('Done')).toBeVisible();
  await click('Export','Selection',/^Paper file/);
  const pending = page.waitForEvent('download');
  await click('Export');
  expect((await pending).suggestedFilename()).toMatch(/\.json$/);
});

test('maps taps, touch and hold, pen gestures and pinch to the chosen tools', async ({browser}) => {
  test.slow();
  const page = await browser.newPage({viewport:{width:1024,height:820},hasTouch:true});
  await track(page);
  const {click,canvas,button,draw,menu,toggle} = await workspace(page);
  await draw();
  const client = await page.context().newCDPSession(page);
  const points = [370,470,570].map((x,id) => ({x,y:350,id}));
  const touch = (count:number) => client.send('Input.dispatchTouchEvent',{
    type:count ? 'touchStart' : 'touchEnd', touchPoints:points.slice(0,count),
  });
  await touch(2);
  await touch(0);
  await expect(button('Redo')).toBeEnabled();
  await touch(3);
  await touch(0);
  await expect(button('Undo')).toBeEnabled();
  const width = () => canvas.locator('..').evaluate(el => el.getBoundingClientRect().width);
  const initial = await width();
  await touch(2);
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[points[0],{...points[1],x:600}]});
  await touch(0);
  await expect.poll(width).toBeCloseTo(initial*2.3,0);
  await menu('Fit canvas');
  await touch(1);
  const radial = page.getByRole('group',{name:'Quick menu'});
  await expect(radial).toBeVisible();
  await touch(0);
  await radial.getByRole('button',{name:'Flip view'}).click();
  await expect(canvas.locator('..')).toHaveAttribute('style',/scale\(-1/);
  await menu('Fit canvas');
  await menu('Preferences');
  await click('Pen and touch');
  await toggle('Show brush outline','Draw with the pen only');
  await page.getByLabel('Pen button').selectOption('Pick colour');
  await click('Close');
  await canvas.hover();
  await expect(page.locator('.brush-outline')).toBeVisible();
  await canvas.dispatchEvent('pointerdown',{pointerType:'pen',button:2});
  await canvas.click({position:{x:50,y:50}});
  await expect(button('Colour')).toHaveAttribute('title',/ffffff/i);
  await menu('Move canvas');
  await click('Brush');
  for (let n=0;n<2;n++) {
    await client.send('Input.dispatchMouseEvent',{type:'mousePressed',x:370,y:350,pointerType:'pen',button:'left',buttons:1});
    await client.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:370,y:350,pointerType:'pen',button:'left'});
  }
  await expect(button('Eraser')).toHaveAttribute('aria-pressed','true');
  await flush(page);
  await page.close();
});
