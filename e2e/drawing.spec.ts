import { newCanvas, newFrame, serializeDrawing } from '@dopamindlabs/writer-paper/drawing';
import { expect, reload, test } from './test';

for (const width of [375, 1280]) {
  test('paints and reopens layered ink at width ' + String(width), async ({page}) => {
    await page.setViewportSize({width, height:800});
    await page.goto('/');
    const click = (name:string) => page.getByRole('button',{name,exact:true}).click();
    await click('Blank canvas');
    await click('Layers');
    await click('New layer');
    await click('Close');
    await click('Brush');
    await click('Markers');
    await click('Marker');
    await click('Close');
    await click('Colour');
    await page.getByLabel('Hex').fill('#cc0000');
    await page.getByLabel('Hex').press('Enter');
    await click('Close');
    const preview = page.getByRole('button',{name:'Size and opacity',exact:true}).locator('svg');
    const strokeWidth = () => preview.evaluate(icon => parseFloat(getComputedStyle(icon).strokeWidth));
    const previousWidth = await strokeWidth();
    await click('Size and opacity');
    await page.getByRole('slider',{name:'Size',exact:true}).press('End');
    await page.keyboard.press('Escape');
    await expect.poll(strokeWidth).toBeGreaterThan(previousWidth);
    const canvas = page.getByLabel('Drawing surface');
    const rect = await canvas.boundingBox();
    if (!rect) throw new Error('Missing canvas');
    expect(rect.width).toBeLessThanOrEqual(width);
    const y = rect.y + rect.height/2;
    const red = () => canvas.locator('canvas').first().evaluate((c: HTMLCanvasElement) => c.getContext('2d')?.getImageData(600,450,1,1).data[1]);
    await page.mouse.move(rect.x + rect.width/4, y);
    await page.mouse.down();
    await page.mouse.move(rect.x + rect.width*0.75, y, {steps:6});
    await page.mouse.up();
    await expect.poll(red).toBeLessThan(200);
    await click('Undo');
    await expect.poll(red).toBe(255);
    await click('Redo');
    await expect(page.getByRole('main')).toHaveAttribute('aria-busy','false');
    await reload(page);
    await expect.poll(red).toBeLessThan(200);
    await click('Layers');
    await click('Layer 2');
    await click('Hide Layer 2');
    await click('Close');
    await expect.poll(red).toBe(255);
    await click('Undo');
    if (width < 640) {
      await click('More');
      await click('Export');
    } else await click('Export');
    await page.getByRole('button',{name:/^Paper file/}).click();
    const download = page.waitForEvent('download');
    await page.getByRole('dialog').getByRole('button',{name:'Export',exact:true}).click();
    const path = await (await download).path();
    await click('Gallery');
    await page.getByLabel('Import JSON').setInputFiles(path);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect.poll(red).toBeLessThan(200);
  });
}

test('edits the second frame and exports the selected frame after reload', async ({page}) => {
  const drawing = newCanvas({width:200,height:100});
  drawing.frames.push(newFrame());
  await page.goto('/');
  const click = (name:string) => page.getByRole('button',{name,exact:true}).click();
  await click('Blank canvas');
  await click('Gallery');
  await page.getByLabel('Import JSON').setInputFiles({
    name:'Frames.json', mimeType:'application/json', buffer:Buffer.from(serializeDrawing(drawing)),
  });
  const frame = page.getByRole('button',{name:'Frame 2'});
  await frame.click();
  await page.getByLabel('Drawing surface').click();
  await expect(page.getByRole('main')).toHaveAttribute('aria-busy','false');
  await reload(page);
  await expect(frame).toHaveAttribute('aria-current','true');
  for (const format of ['PNG','SVG','JSON']) {
    await click('Export');
    const pending = page.waitForEvent('download');
    await page.getByRole('button',{name:new RegExp('^'+(format==='JSON'?'Paper file':format))}).click();
    await page.getByRole('dialog').getByRole('button',{name:'Export',exact:true}).click();
    const bytes = Buffer.concat(await (await (await pending).createReadStream()).toArray());
    if (format === 'JSON') {
      const file = JSON.parse(bytes.toString());
      expect(file.frames[0].layers[0].marks).toHaveLength(0);
      expect(file.frames[1].layers[0].marks).toHaveLength(1);
    } else if (format === 'SVG') expect(bytes.toString()).toContain('data:image/png');
    else expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
  }
});
