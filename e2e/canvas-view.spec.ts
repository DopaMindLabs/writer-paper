import type { Locator } from '@playwright/test';
import { brush, drawStroke, makeShape, newCanvas, serializeDrawing } from '@dopamindlabs/writer-paper/drawing';
import { expect, reload, test } from './test';
import { workspace } from './workspace';

for (const tablet of [false,true]) {
  test.describe(tablet?'Tablet header':'Desktop header',()=>{
    test.use({hasTouch:tablet,viewport:tablet?{width:1194,height:834}:{width:1440,height:880}});
    test('switches panels in a shared column without covering the page', async ({page})=>{
      const {click,button,canvas}=await workspace(page);
      const header=page.locator('.paper-header');
      const panel=page.getByRole('dialog');
      const paper=canvas.locator('..');
      const bottom=await header.evaluate(el=>el.getBoundingClientRect().bottom);
      const before=await paper.boundingBox();
      for (const name of ['Guides','Adjust','Layers','More']) {
        await click(name);
        await expect(panel).toHaveCount(1);
        await expect(panel).toHaveAccessibleName(name.toLowerCase());
        await expect(header.getByRole('button',{name,exact:true})).toHaveAttribute('aria-expanded','true');
        const rect=await panel.boundingBox();
        if (!rect) throw new Error('Missing panel');
        expect(rect.y).toBeGreaterThanOrEqual(bottom);
        expect(await paper.evaluate(el=>el.getBoundingClientRect().right)).toBeLessThanOrEqual(rect.x);
      }
      await click('More');
      await expect(panel).toHaveCount(0);
      expect(await paper.boundingBox()).toEqual(before);
      await click('Layers','Elements');
      await header.getByRole('button',{name:'Layers'}).click();
      await expect(panel).toHaveCount(0);
      await click('Guides');
      await page.keyboard.press('Escape');
      await expect(button('Guides')).toBeFocused();
    });
  });
}

test('keeps zoom clear of the tools and the layer controls usable beside a narrow canvas',async ({page})=>{
  await page.setViewportSize({width:900,height:760});
  const {click,draw,button,saved}=await workspace(page);
  await draw();
  await click('Select','Invert','Layers');
  const zoom=await page.getByRole('group',{name:'Zoom',exact:true}).boundingBox();
  const tools=await page.getByRole('group',{name:'Drawing tools'}).boundingBox();
  if (!zoom || !tools) throw new Error('Missing zoom or drawing tools');
  expect(zoom.y+zoom.height).toBeLessThan(tools.y);
  await click('Mask selection');
  await expect(button('Mask selection')).toHaveAttribute('aria-pressed','true');
  await click('Mask selection','New group');
  await page.getByLabel('Group name').fill('Study');
  await click('Apply','Hide group Study');
  await expect(page.getByText(/unlocked layer/)).toBeVisible();
  await click('Show group Study','New group','Remove from group');
  await expect(button('Hide group Study')).toHaveCount(0);
  const colour=page.getByLabel('Background colour');
  await colour.fill('#f0e2d4');
  await click('Hide background','Show background');
  await expect(colour).toHaveValue('#f0e2d4');
  await saved();
  await click('Close','More');
  await page.getByLabel('Drawing surface').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('opens the quick menu at the pen and keeps the pen button independent of pan',async ({page})=>{
  const {click,draw,button,canvas}=await workspace(page);
  const choose=async (name:string)=>{
    await canvas.dispatchEvent('pointerdown',{pointerType:'pen',button:2,clientX:440,clientY:320});
    const radial=page.getByRole('group',{name:'Quick menu'});
    await expect(radial).toBeVisible();
    const bounds=await radial.boundingBox();
    if (!bounds) throw new Error('Missing quick menu');
    expect(bounds.x+bounds.width/2).toBeCloseTo(440,0);
    expect(bounds.y+bounds.height/2).toBeCloseTo(320,0);
    await radial.getByRole('button',{name,exact:true}).click();
  };
  await draw();
  await choose('Undo');
  await expect(button('Redo')).toBeEnabled();
  await choose('Move canvas');
  const paper=canvas.locator('..');
  const left=()=>paper.evaluate(el=>el.getBoundingClientRect().left);
  const start=await left();
  await draw(0.45,0.5);
  await expect.poll(left).toBeGreaterThan(start);
  await expect(button('Redo')).toBeEnabled();
  await choose('Select');
  await expect(button('Select')).toHaveAttribute('aria-pressed','true');
  await choose('Eraser');
  await expect(button('Eraser')).toHaveAttribute('aria-pressed','true');
  await choose('Colour');
  await click('Close');
  await choose('Pick colour');
  await canvas.click();
  await expect(button('Colour')).toHaveAttribute('title',/ffffff/i);
});

test('fits the colourful butterfly illustration and its removable tracing guide on a phone',async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  const {canvas,pixels,click,draw}=await workspace(page,true);
  const guide=page.locator('.wing-guide');
  await expect(guide).toBeInViewport({ratio:1});
  await expect(canvas).toBeInViewport({ratio:1});
  const colour=()=>pixels.evaluate((node:HTMLCanvasElement)=>{
    const ctx=node.getContext('2d');
    if (!ctx) throw new Error('Missing canvas');
    const pixels=ctx.getImageData(0,0,node.width/2,node.height).data;
    const fraction=(matches:(r:number,g:number,b:number)=>boolean)=>{
      let count=0;
      for (let i=0;i<pixels.length;i+=4) {
        if (matches(pixels[i],pixels[i+1],pixels[i+2])) count++;
      }
      return 4*count/pixels.length;
    };
    return {
      gold:fraction((r,g,b)=>r>230 && g>135 && b<110),
      blue:fraction((r,g,b)=>b>185 && r<85 && g<170),
      pink:fraction((r,g,b)=>r>215 && g<105 && b>80),
      turquoise:fraction((r,g,b)=>r<100 && g>170 && b>145),
    };
  });
  // All four colours should be clearly visible together on the first wing.
  await expect.poll(async ()=>Math.min(...Object.values(await colour()))).toBeGreaterThan(0.01);
  const first=await colour();
  await click('Another drawing');
  await expect.poll(async ()=>(await colour()).blue).toBeGreaterThan(first.blue+0.03);
  await click('Another drawing');
  await expect.poll(async ()=>(await colour()).pink).toBeGreaterThan(first.pink+0.03);
  const before=await canvas.boundingBox();
  await draw(0.7,0.8);
  await expect(guide).toHaveCount(0);
  expect(await canvas.boundingBox()).toEqual(before);
});

test('opens a Paper file directly from the first header on a phone',async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  const {button}=await workspace(page,true);
  await expect(button('Another drawing')).toBeInViewport({ratio:1});
  await expect(button('See a sample')).toBeInViewport({ratio:1});
  const open = button('Open Paper file');
  await expect(open).toHaveAttribute('title', 'Import');
  const choose = page.waitForEvent('filechooser');
  await open.press('Enter');
  const picker = await choose;
  await picker.setFiles({name:'Broken.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await expect(page.getByRole('alert')).toContainText('Could not open Broken.json');
  await page.getByLabel('Import',{exact:true}).setInputFiles({name:'Notes.json',mimeType:'application/json',buffer:Buffer.from(serializeDrawing(newCanvas()))});
  await expect(page.getByLabel('Canvas title')).toHaveValue('Notes');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test.describe('High density drawing',()=>{
  test.use({viewport:{width:1000,height:730},deviceScaleFactor:2});
  test('rasterises the visible region again as the user zooms, draws and fits',async ({page})=>{
    const {click,canvas,pixels,button,saved}=await workspace(page);
    const doc=newCanvas({width:200,height:150});
    doc.frames[0].layers[0].marks.push(makeShape('line',[{x:100,y:0},{x:100,y:150}],{width:0.25}));
    await click('Gallery');
    await page.getByLabel('Import JSON').setInputFiles({
      name:'Fine line.json',mimeType:'application/json',buffer:Buffer.from(serializeDrawing(doc)),
    });
    await expect(page.getByLabel('Canvas title')).toHaveValue('Fine line');
    const density=()=>pixels.evaluate((el:HTMLCanvasElement)=>el.width/el.getBoundingClientRect().width);
    await expect.poll(density).toBeCloseTo(2,1);
    for(let i=0;i<7;i++) await click('Zoom in');
    await expect(button('477%, back to 100%')).toBeVisible();
    await expect.poll(density).toBeCloseTo(2,1);
    const line=await pixels.evaluate((el:HTMLCanvasElement)=>{
      const ctx=el.getContext('2d');
      if(!ctx) throw new Error('Missing canvas');
      const pixels=ctx.getImageData(0,el.height/2,el.width,1).data;
      const red=pixels.filter((_,index)=>index%4===0);
      return {dark:red.filter(value=>value<64).length,soft:red.filter(value=>value>=64 && value<255).length,
        area:el.width*el.height};
    });
    expect(line.dark).toBeGreaterThan(3);
    expect(line.soft).toBeLessThanOrEqual(2);
    expect(line.area).toBeLessThan(6020000);
    const bounds=await canvas.locator('..').boundingBox();
    if(!bounds) throw new Error('Missing canvas');
    const x=bounds.x+bounds.width*0.55,y=bounds.y+bounds.height/2;
    await page.mouse.click(x,y);
    await saved();
    await expect(button('Undo')).toBeEnabled();
    await click('Fit canvas');
    await expect.poll(density).toBeCloseTo(2,1);
    await expect.poll(()=>pixels.evaluate((el:HTMLCanvasElement)=>{
      const ctx=el.getContext('2d');
      return ctx?.getImageData(el.width*0.55,el.height/2,1,1).data[0];
    })).toBeLessThan(245);
  });
});

async function expectSolid(pixels: Locator, grey: number) {
  await expect.poll(() => pixels.evaluate((el: HTMLCanvasElement, value) => {
    const data = el.getContext('2d')?.getImageData(0, 0, el.width, el.height).data;
    return data?.every((byte, i) => byte === (i % 4 === 3 ? 255 : value));
  }, grey)).toBe(true);
}

test.describe('Bucket fill at fractional scale', () => {
  test.use({viewport:{width:1250,height:804}, deviceScaleFactor:2});
  test('recolours black ink and a matching fill without leaving dark specks', async ({page}) => {
    const {draw,click,canvas,pixels,saved}=await workspace(page);
    await draw(0.17,0.65);
    await draw(0.76,0.87);
    await click('Fill');
    const position={x:50,y:50};
    await canvas.click({position});
    await saved();
    await click('Colour');
    await page.getByLabel('Hex').fill('#ffffff');
    await page.getByLabel('Hex').press('Enter');
    await click('Close');
    await canvas.click({position});
    await saved();
    await expectSolid(pixels, 255);
    await click('Undo');
    await expectSolid(pixels, 22);
    await click('Redo');
    await saved();
    await reload(page);
    await expectSolid(pixels, 255);
  });

  test('fills a fresh canvas solid black even when canvas reads contain noise', async ({page}) => {
    const {click, canvas, pixels, saved} = await workspace(page);
    await click('Blot');
    await saved();
    await click('Gallery', 'New canvas', 'Create');
    await saved();
    await expectSolid(pixels, 255);
    await click('Colour');
    await page.getByLabel('Hex').fill('#000000');
    await page.getByLabel('Hex').press('Enter');
    await click('Close', 'Fill');
    // Simulate a browser changing a few colour bits when reading transparent pixels.
    await page.evaluate(() => {
      const read = CanvasRenderingContext2D.prototype.getImageData;
      CanvasRenderingContext2D.prototype.getImageData = function (...args) {
        const image = read.apply(this, args);
        for (let i = 4000; i < image.data.length; i += 40000) {
          if (!image.data[i + 3]) image.data[i] ^= 1;
        }
        return image;
      };
    });
    await canvas.click();
    await saved();
    await expectSolid(pixels, 0);
    await click('Undo');
    await expectSolid(pixels, 255);
    await click('Redo');
    await expectSolid(pixels, 0);

    // Re-run the flood on a layer with a mark but no visible ink.
    await click('Undo', 'Eraser');
    await canvas.click();
    await click('Fill');
    await canvas.click();
    await saved();
    await expectSolid(pixels, 0);
  });
});

test('keeps a bucket fill against black ink when zooming at the pointer', async ({page}) => {
  const {click, button, canvas, pixels, saved} = await workspace(page);
  const doc = newCanvas({width:960,height:640});
  doc.frames[0].layers[0].marks.push(drawStroke(
    [{x:480,y:-10},{x:480,y:650}], brush('pen',{colour:'#000000',width:10.5}),
  ));
  await click('Gallery');
  await page.getByLabel('Import JSON').setInputFiles({
    name:'Ink.json',mimeType:'application/json',buffer:Buffer.from(serializeDrawing(doc)),
  });
  await expect(page.getByLabel('Canvas title')).toHaveValue('Ink');
  await click('Colour');
  await page.getByLabel('Hex').fill('#0000ff');
  await page.getByLabel('Hex').press('Enter');
  await click('Close','Fill');
  const paper = canvas.locator('..');
  const start = await paper.boundingBox();
  if (!start) throw new Error('Missing drawing page');
  const x = Math.round(start.x + start.width / 4);
  await page.mouse.click(x, start.y + start.height / 2);
  await saved();
  const row = () => pixels.evaluate((el:HTMLCanvasElement) => {
    const data = el.getContext('2d')?.getImageData(0,el.height/2,el.width,1).data;
    if (!data) throw new Error('Missing canvas');
    const left = data.slice(0,Math.floor(el.width/2)*4);
    return {
      blue:data[2], black:data[4*Math.floor(el.width/2)+2], white:data.at(-4),
      fringe:Math.max(...left.filter((_,i)=>i%4===0)),
    };
  });
  const clean = {blue:255,black:0,white:255,fringe:0};
  await expect.poll(row).toEqual(clean);
  for (const [delta, percent] of [[-100,125],[100,100]]) {
    await page.mouse.wheel(0,delta);
    await expect(button(percent+'%, back to 100%')).toBeVisible();
    const box = await paper.boundingBox();
    if (!box) throw new Error('Missing drawing page');
    expect((x-box.x)/box.width).toBeCloseTo((x-start.x)/start.width,3);
    await expect.poll(row).toEqual(clean);
  }
  await page.keyboard.press('+');
  await expect(button('125%, back to 100%')).toBeVisible();
  await page.keyboard.press('-');
  await expect(button('100%, back to 100%')).toBeVisible();
  await click('Undo');
  await expect(button('Undo')).toBeDisabled();
});
