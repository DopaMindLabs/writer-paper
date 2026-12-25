import { context } from './context.fixture';
import { it, expect } from 'vitest';
import { createCanvas } from '@napi-rs/canvas';
import {
  newCanvas,
  makeShape,
  makeLayer,
  addPicture,
  drawStroke,
  brush,
} from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing, exportDrawing } from '@dopamindlabs/writer-paper/drawing/export';
const canvas = (width: number, height: number) =>
  createCanvas(width, height) as unknown as HTMLCanvasElement;
it('composites editable artwork and omits traced images from exports', async () => {
  const d = newCanvas({ width: 32, height: 32 });
  const box = makeShape(
    'rectangle',
    [
      { x: 2, y: 2 },
      { x: 24, y: 24 },
    ],
    { fill: '#ff0000' },
  );
  d.frames[0].layers.push(makeLayer('box', [box]));
  addPicture(
    d.frames[0],
    { width: 1, height: 1, data: new Uint8ClampedArray([0, 0, 255, 255]) },
    { purpose: 'trace', width: 32, height: 32, opacity: 1 },
  );
  const pixel = (preview: boolean) =>
    Array.from(
      context(renderDrawing(d, { canvas, preview })).getImageData(10, 10, 1, 1).data,
    );
  expect(pixel(true)).toEqual([0, 0, 255, 255]);
  expect(pixel(false)).toEqual([255, 0, 0, 255]);
  d.frames[0].layers[0].marks.push(
    drawStroke(
      [
        { x: 1, y: 1 },
        { x: 20, y: 12 },
      ],
      brush('watercolour'),
    ),
  );
  for (const format of ['png', 'jpeg', 'bmp', 'tiff', 'pdf', 'psd', 'svg', 'paper'] as const) {
    const blob = await exportDrawing(d, { canvas, format });
    expect(blob.size).toBeGreaterThan(36);
  }
});
