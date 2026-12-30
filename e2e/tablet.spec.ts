import { createCanvas, loadImage } from '@napi-rs/canvas';
import { addPicture, makeLayer, newCanvas, serializeDrawing } from '@dopamindlabs/writer-paper/drawing';
import { expect, test } from './test';
import { workspace } from './workspace';

test.use({hasTouch:true,viewport:{width:1024,height:768}});

// Check what the browser actually presents, including any compositing blur.
async function checkStrokeEdge(screenshot:Buffer) {
  const image=await loadImage(screenshot);
  const ctx=createCanvas(image.width,image.height).getContext('2d');
  ctx.drawImage(image,0,0);
  const row=ctx.getImageData(0,image.height/2,image.width,1).data;
  const red=row.filter((_,i)=>i%4===0);
  expect(red.filter(value=>value<45).length).toBeGreaterThan(8);
  expect(red.filter(value=>value>235).length).toBeGreaterThan(60);
  expect(red.filter(value=>value>=45 && value<=235).length).toBeLessThanOrEqual(8);
}

test.describe('High density tablet',()=>{
  test.use({deviceScaleFactor:2,isMobile:true});
  for (const welcome of [true,false]) {
    test('lays out the canvas at pinch size for '+(welcome?'the butterfly':'a new stroke'),async ({page})=>{
      const {canvas,pixels,draw,saved}=await workspace(page,welcome);
      if (!welcome) {
        await draw(0.35,0.65);
        await saved();
      }
      const paper=canvas.locator('..');
      const width=()=>paper.evaluate(el=>el.getBoundingClientRect().width);
      const start=await paper.boundingBox();
      if (!start) throw new Error('Missing drawing page');
      const client=await page.context().newCDPSession(page);
      const finger={
        x:Math.round(start.x+start.width*(welcome?497/1160:0.5)),
        y:Math.round(start.y+start.height*(welcome?455/780:0.5)),id:1,
      };
      const points=(gap:number)=>[finger,{...finger,x:finger.x+gap,id:2}];
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points(55)});
      await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(440)});
      await expect.poll(width).toBeCloseTo(start.width*8,0);
      const geometry=()=>pixels.evaluate((el:HTMLCanvasElement)=>{
        const displayed=el.getBoundingClientRect().width;
        return {stretch:Math.abs(el.clientWidth-displayed),density:el.width/displayed,pixels:el.width*el.height};
      });
      await expect.poll(geometry).toMatchObject({density:expect.closeTo(2,1)});
      expect((await geometry()).stretch).toBeLessThan(1);
      if (!welcome) {
        const clip={x:finger.x-48,y:finger.y-4,width:96,height:8};
        await checkStrokeEdge(await page.screenshot({clip,scale:'device'}));
      }
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      expect((await geometry()).pixels).toBeLessThan(6020000);
      if (welcome) expect(await page.locator('.wing-guide').boundingBox()).toEqual(await paper.boundingBox());
      await expect(page.getByText('Could not draw',{exact:false})).toHaveCount(0);
    });
  }
  test('redraws visible ink at the magnified browser density',async ({page})=>{
    const {pixels,draw}=await workspace(page);
    await draw();
    const client=await page.context().newCDPSession(page);
    const density=()=>pixels.evaluate((el:HTMLCanvasElement)=>el.width/el.getBoundingClientRect().width);
    await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});
    await expect.poll(density).toBeCloseTo(4,1);
    await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
    await expect.poll(density).toBeCloseTo(2,1);
  });
});

test('fits the whole page beside icon tools and leaves it clear for drawing', async ({page}) => {
  const {button,canvas,click,menu} = await workspace(page);
  const rail = page.getByRole('group',{name:'Drawing tools'});
  await expect(canvas).toBeInViewport({ratio:1});
  await expect(page.getByLabel('Start with')).toBeHidden();
  await expect(button('Brush')).toHaveAttribute('title','Brush');
  await expect(button('Size and opacity')).toBeInViewport({ratio:1});
  await expect(button('Finger drawing')).toHaveCount(0);
  await expect(page.getByRole('group',{name:'Zoom'})).toHaveCount(0);
  await expect(button('Starters')).toBeInViewport({ratio:1});
  await click('Starters','Blot');
  await expect(page.getByRole('dialog')).toBeHidden();
  await click('Starters');
  await page.getByLabel('Template').selectOption('Timeline');
  await expect(button('Starters')).toBeHidden();
  const before = await canvas.boundingBox();
  if (!before) throw new Error('Missing drawing surface');
  await click('Full screen');
  await expect(rail).toBeHidden();
  await expect.poll(async () => (await canvas.boundingBox())?.width).toBeGreaterThan(before.width);
  await click('Exit full screen');
  await menu('Settings');
  await click('Buttons','Left','Back');
  for (const [width,height] of [[820,1100],[1366,1024],[640,870]]) {
    await page.setViewportSize({width,height});
    await expect(button('More')).toBeInViewport({ratio:1});
    await expect(button('Undo')).toBeInViewport({ratio:1});
    const tool = await button('Brush').boundingBox();
    expect(tool?.height).toBeGreaterThanOrEqual(44);
    const paper = await canvas.boundingBox();
    if (!tool || !paper) throw new Error('Missing canvas or brush');
    expect(tool.x).toBeGreaterThanOrEqual(paper.x+paper.width);
  }
});

test('switches tablet panels directly and draws on the first contact outside a panel', async ({page}) => {
  const {button,click,draw,saved} = await workspace(page);
  const panel = page.getByRole('dialog');
  await click('Brush');
  await expect(panel).toBeInViewport();
  await click('Graphite 2B');
  await expect(panel).toBeHidden();
  await click('Colour','Layers','Guides');
  await expect(panel).toHaveAccessibleName('guides');
  await page.keyboard.press('Escape');
  await expect(button('Guides')).toBeFocused();
  await click('More','More','Layers','Eraser');
  await expect(panel).toBeHidden();
  await expect(button('Eraser')).toHaveAttribute('aria-pressed','true');
  await click('Brush','Colour');
  await draw(0.66,0.8);
  await saved();
  await expect(panel).toBeHidden();
  await expect(button('Undo')).toBeEnabled();
});

test('previews ink without decoding the underlying picture for every point', async ({page}) => {
  const {canvas,pixels,overlay,button,saved,click} = await workspace(page);
  const doc = newCanvas({width:1160,height:780});
  const data = new Uint8ClampedArray(128*128*4).fill(225);
  addPicture(doc.frames[0],{width:128,height:128,data},{width:1160,height:780});
  doc.frames[0].layers.push(makeLayer('Ink'));
  await click('Gallery');
  await page.getByLabel('Import JSON').setInputFiles({
    name:'Picture.json',mimeType:'application/json',buffer:Buffer.from(serializeDrawing(doc)),
  });
  await expect(pixels).toHaveAttribute('width','1160');
  await page.evaluate(() => {
    const decode = window.atob;
    window.atob = value => {
      if (value.length > 10000) document.body.dataset.decoded = 'yes';
      return decode(value);
    };
  });
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Missing canvas');
  const x = box.x+box.width*0.8, y = box.y+box.height*0.5;
  const pixel = () => pixels.evaluate((el:HTMLCanvasElement) =>
    el.getContext('2d')?.getImageData(el.width*0.8,el.height*0.5,1,1).data[0]);
  const before = await pixel();
  expect(before).toBeLessThan(255);
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+50,y,{steps:6});
  await expect.poll(() => overlay.evaluate((el:HTMLCanvasElement) =>
    el.getContext('2d')?.getImageData(el.width*0.8,el.height*0.5,1,1).data[3])).toBeGreaterThan(0);
  await expect(page.locator('body')).not.toHaveAttribute('data-decoded','yes');
  await page.mouse.up();
  await saved();
  await expect.poll(pixel).not.toBe(before);
  await button('Undo').click();
  await expect.poll(pixel).toBe(before);
});

test('keeps an off-centre pinch anchored and pans without drawing', async ({page}) => {
  const {canvas,button,menu} = await workspace(page);
  const relative = () => canvas.locator('..').evaluate(el => {
    const rect = el.getBoundingClientRect();
    return [(320-rect.left)/rect.width,(330-rect.top)/rect.height];
  });
  const start = await relative();
  const width = () => canvas.locator('..').evaluate(el => el.getBoundingClientRect().width);
  const initial = await width();
  const client = await page.context().newCDPSession(page);
  const points = [{x:320,y:330,id:1},{x:440,y:330,id:2}];
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[points[0],{...points[1],x:560}]});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect.poll(width).toBeCloseTo(initial*2,0);
  const end = await relative();
  expect(end[0]).toBeCloseTo(start[0],2);
  expect(end[1]).toBeCloseTo(start[1],2);
  await menu('Fit canvas');
  await menu('Move canvas');
  await page.mouse.move(320,330);
  await page.mouse.down();
  await page.mouse.move(420,420,{steps:4});
  await page.mouse.up();
  expect((await relative())[0]).toBeLessThan(start[0]);
  await menu('Fit canvas');
  expect(await relative()).toEqual(start);
  await expect(button('Undo')).toBeDisabled();
});

test('keeps the butterfly and the ink in place when drawing starts', async ({page}) => {
  const {canvas,button,saved} = await workspace(page,true);
  await expect(page.getByText('Draw the other half')).toBeVisible();
  await expect(button('Brush')).toHaveCount(0);
  const bounds = await canvas.boundingBox();
  await canvas.tap({position:{x:350,y:245}});
  await saved();
  await expect(page.getByLabel('Canvas title')).toHaveValue('Butterfly');
  expect(await canvas.boundingBox()).toEqual(bounds);
  await button('Undo').tap();
  await expect(button('Redo')).toBeEnabled();
});
