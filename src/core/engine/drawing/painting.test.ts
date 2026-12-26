import { context } from './context.fixture';
import { it, expect } from 'vitest';
import { createCanvas } from '@napi-rs/canvas';
import {
  makeLayer,
  brush,
  drawStroke,
  paint,
  eraseStrokes,
  select,
  transform,
  makeShape,
  outline,
  shapeMarks,
  addMarks,
  makeText,
  makeFill,
  newCanvas,
  scanSketch,
  importFrames,
  brushFile,
  palettes,
  importPalette,
  paperSize,
  maskSelection,
  duplicateLayer,
  moveLayer,
  deleteLayer,
  deleteFrame,
} from '@dopamindlabs/writer-paper/drawing';
import {
  renderDrawing,
  rasteriseSelection,
  adjustSelection,
} from '@dopamindlabs/writer-paper/drawing/export';

const canvas = (w: number, h: number) => createCanvas(w, h) as unknown as HTMLCanvasElement;
const a = { x: 2, y: 2 },
  b = { x: 18, y: 2 },
  c = { x: 18, y: 18 },
  d = { x: 2, y: 18 };
const pen = brush('pen');
const pixel = (out: HTMLCanvasElement, x: number, y: number) => [
  ...context(out).getImageData(x, y, 1, 1).data,
];
it('selects crossing strokes by their transformed path and erases whole strokes only', () => {
  const layer = makeLayer('Ink');
  paint(layer, [a, c], { brush: pen });
  paint(layer, [a, d], { brush: pen, tidy: true });
  expect(layer.marks[1].kind).toBe('line');
  transform(layer, [0], { dx: 2 });
  expect(
    select(layer, {
      lasso: [
        { x: 10, y: 8 },
        { x: 14, y: 8 },
        { x: 14, y: 12 },
        { x: 10, y: 12 },
      ],
    }),
  ).toEqual([0]);
  expect(select(layer, { colour: '#161619', tolerance: 0.02 })).toEqual([0, 1]);
  expect(select(layer, { lasso: [] })).toEqual([]);
  const box = makeLayer('Box', [makeShape('rectangle', [a, c], { fill: '#ff0000' })]);
  expect(
    select(box, {
      lasso: [
        { x: 5, y: 5 },
        { x: 7, y: 5 },
        { x: 5, y: 7 },
      ],
    }),
  ).toEqual([0]);
  const fixed = { ...drawStroke([a, c], pen), locked: true };
  layer.marks.push(fixed);
  expect(eraseStrokes(layer, [b, d], 1)).toHaveLength(1);
  expect(layer.marks).toHaveLength(2);
  layer.locked = true;
  expect(() => eraseStrokes(layer, [a], 1)).toThrow();
  expect(() => paint(layer, [a], { brush: pen })).toThrow();
  expect(() => paint(layer, [], { brush: pen })).toThrow();
});
it('exposes custom brush outlines, square constraints and optional solid fills', () => {
  const rect = makeShape('rectangle', [a, { x: 10, y: 18 }], { fill: '#123456' });
  const [fill, line] = shapeMarks(rect, { brush: pen, square: true });
  expect(fill.kind).toBe('rectangle');
  expect(line.kind).toBe('stroke');
  expect(outline(line)).toContainEqual({ x: 10, y: 10 });
  expect(outline(makeShape('ellipse', [a, c])).length).toBeGreaterThan(30);
  expect(shapeMarks(makeShape('polygon', [a, b, c]), { brush: pen })).toHaveLength(1);
  expect(shapeMarks(rect)).toEqual([rect]);
  expect(shapeMarks(makeShape('line', [a, b]), { brush: pen })).toHaveLength(1);
  expect(shapeMarks(makeShape('ellipse', [c, a]), { square: true })).toHaveLength(1);
  expect(makeFill(a, '#123456')).toMatchObject({ kind: 'fill', tolerance: 0 });
});
it('limits transparency lock to new marks and respects whole-stroke opacity', () => {
  const doc = newCanvas({ width: 32, height: 32, background: 'transparent' });
  const l = doc.frames[0].layers[0];
  paint(l, [a, c], { brush: brush('highlighter', { width: 10, opacity: 0.4 }) });
  const out = () => renderDrawing(doc, { canvas });
  expect(pixel(out(), 10, 10)[3]).toBeCloseTo(102, 0);
  addMarks(l, [
    makeShape(
      'rectangle',
      [
        { x: 21, y: 21 },
        { x: 27, y: 27 },
      ],
      { fill: '#00ffff' },
    ),
  ]);
  l.alphaLock = true;
  addMarks(l, [makeShape('rectangle', [a, { x: 28, y: 28 }], { fill: '#ff0000' })]);
  l.alphaLock = false;
  expect(pixel(out(), 23, 23)).toEqual([255, 0, 0, 255]);
  expect(pixel(out(), 5, 22)[3]).toBe(0);
  expect(pixel(out(), 10, 10)[3]).toBeCloseTo(102, 0);
  paint(l, [a], { brush: brush('smudge') });
  expect(pixel(out(), 23, 23)[3]).toBe(255);
});
it('turns text into an image and adjusts only selected objects', () => {
  const doc = newCanvas({ width: 32, height: 32, background: 'transparent' });
  const layer = doc.frames[0].layers[0];
  layer.marks.push(
    makeShape('rectangle', [a, c], { fill: '#ff0000' }),
    makeText('A', { x: 20, y: 10 }),
  );
  const group = { layer: 0, indices: [1] };
  rasteriseSelection(doc, group, { canvas });
  expect(layer.marks[1].kind).toBe('picture');
  adjustSelection(doc, { layer: 0, indices: [0] }, { canvas, adjust: { invert: true } });
  expect(pixel(renderDrawing(doc, { canvas }), 10, 10)).toEqual([0, 255, 255, 255]);
  expect(() => rasteriseSelection(doc, { layer: 1, indices: [0] }, { canvas })).toThrow();
  expect(() => adjustSelection(doc, group, { canvas, adjust: { brightness: 2 } })).toThrow();
  layer.locked = true;
  expect(() => rasteriseSelection(doc, group, { canvas })).toThrow();
});
it('manages layers and imports a sequence without leaving an empty flipbook', () => {
  const doc = newCanvas();
  const frame = doc.frames[0];
  frame.layers[0].marks.push(makeShape('rectangle', [a, c]));
  duplicateLayer(frame, 0);
  moveLayer(frame, 1, 0);
  maskSelection(frame.layers[0], [a, b, c, d]);
  expect(frame.layers[1].mask).toBeUndefined();
  deleteLayer(frame, 1);
  expect(() => deleteLayer(frame, 0)).toThrow();
  expect(() => moveLayer(frame, 0, 1)).toThrow();
  expect(() => deleteFrame(doc, 0)).toThrow();
  const image = { width: 1, height: 1, data: Uint8ClampedArray.of(10, 20, 30, 255) };
  importFrames(doc, [image, image]);
  expect(doc.frames[2].layers[0].marks[0].kind).toBe('picture');
  deleteFrame(doc, 0);
  expect(doc.frames).toHaveLength(2);
  expect(() => scanSketch(image, [a, b, c, d])).toThrow();
  expect(paperSize('journal', 254)).toEqual({ width: 1800, height: 1200, dpi: 254 });
  expect(paperSize('4K').width).toBe(3840);
  expect(brushFile(pen)).toBe(JSON.stringify(pen));
  expect(importPalette(JSON.stringify(palettes[0]))).toEqual(palettes[0]);
  expect(() => importPalette('{"colours":[]}')).toThrow();
});
