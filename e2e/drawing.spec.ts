import { newCanvas, newFrame, serializeDrawing } from '../src/drawing/index';
import { expect, reload, test } from './test';

for (const width of [375, 1280]) {
  test('paints and reopens layered ink at width ' + String(width), async ({page}) => {
    await page.setViewportSize({width, height:800});
    await page.goto('/');
    const click = (name:string) => page.getByRole('button',{name,exact:true}).click();
    await click('Pages');
    await click('New drawing');
    await click('Add layer');
    await page.getByLabel('Brush', {exact:true}).selectOption('marker');
    await page.getByLabel('Ink colour').fill('#cc0000');
    await page.getByLabel('Width',{exact:true}).press('End');
    const canvas = page.locator('canvas');
    const rect = await canvas.boundingBox();
    if (!rect) throw new Error('Missing canvas');
    expect(rect.width).toBeLessThanOrEqual(width);
    const y = rect.y + rect.height/2;
    const red = () => canvas.evaluate((c: HTMLCanvasElement) => c.getContext('2d')?.getImageData(600,450,1,1).data[1]);
    await page.mouse.move(rect.x + rect.width/4, y);
    await page.mouse.down();
    await page.mouse.move(rect.x + rect.width*0.75, y, {steps:6});
    await page.mouse.up();
    await expect.poll(red).toBeLessThan(200);
    await click('Undo');
    await expect.poll(red).toBe(255);
    await click('Redo');
    await expect(page.getByText('Saved',{exact:true})).toBeVisible();
    await reload(page);
    await expect.poll(red).toBeLessThan(200);
    await page.getByLabel('Active layer').selectOption('1');
    await click('Layer visible');
    await expect.poll(red).toBe(255);
    await click('Undo');
    await click('Export');
    const download = page.waitForEvent('download');
    await page.getByText('JSON',{exact:true}).click();
    const path = await (await download).path();
    await click('Pages');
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
  await click('Pages');
  await page.getByLabel('Import JSON').setInputFiles({
    name:'Frames.json', mimeType:'application/json', buffer:Buffer.from(serializeDrawing(drawing)),
  });
  const frame = page.getByLabel('Frame',{exact:true});
  await frame.selectOption('1');
  await page.locator('canvas').click();
  await expect(page.getByText('Saved',{exact:true})).toBeVisible();
  await reload(page);
  await expect(frame).toHaveValue('1');
  for (const format of ['PNG','SVG','JSON']) {
    await click('Export');
    const pending = page.waitForEvent('download');
    await page.getByText(format,{exact:true}).click();
    const bytes = Buffer.concat(await (await (await pending).createReadStream()).toArray());
    if (format === 'JSON') {
      const file = JSON.parse(bytes.toString());
      expect(file.frames[0].layers[0].marks).toHaveLength(0);
      expect(file.frames[1].layers[0].marks).toHaveLength(1);
    } else if (format === 'SVG') expect(bytes.toString()).toContain('data:image/png');
    else expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
  }
});
