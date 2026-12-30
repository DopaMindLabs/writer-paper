import 'konva/napi-backend';
import { expect, it } from 'vitest';
import { brush, drawStroke, makeFill, makeLayer, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing } from '@dopamindlabs/writer-paper/drawing/export';
import { context } from './context.fixture';

const at = { x: 4, y: 12 };
const line = drawStroke(
  [{ x: 12, y: 0 }, { x: 12, y: 24 }],
  brush('pen', { width: 4.5, colour: '#000000' }),
);

it.each([1, 1.1875, 2])('replaces ink and a matching fill without specks at scale %s', (scale) => {
  const doc = newCanvas({ width: 96, height: 64 });
  const { marks } = doc.frames[0].layers[0];
  const pen = brush('fountain');
  marks.push(drawStroke([{ x: 12, y: 15 }, { x: 50, y: 56 }, { x: 84, y: 12 }], pen));
  for (const colour of [pen.colour, '#ffffff']) {
    marks.push(makeFill(at, colour));
    const image = renderDrawing(doc, { scale, transparent: true });
    const { data } = context(image).getImageData(0, 0, image.width, image.height);
    const grey = parseInt(colour.slice(1, 3), 16);
    expect(data.every((byte, i) => byte === (i % 4 === 3 ? 255 : grey))).toBe(true);
  }
});

it('recolours the joins of intersecting strokes without painting past a different line', () => {
  const doc = newCanvas({ width: 440, height: 300 });
  const pen = brush('fountain');
  const { marks } = doc.frames[0].layers[0];
  marks.push(
    drawStroke([{ x: 33, y: 30 }, { x: 360, y: 272 }], pen),
    drawStroke([{ x: 33, y: 260 }, { x: 360, y: 42 }], pen),
    drawStroke([{ x: 400, y: 0 }, { x: 400, y: 300 }], brush('pen', { width: 12, colour: '#151515' })),
    makeFill(at, pen.colour),
    makeFill(at, '#ffffff'),
  );
  const ctx = context(renderDrawing(doc, { transparent: true }));
  expect(ctx.getImageData(0, 0, 380, 300).data.every(byte => byte === 255)).toBe(true);
  expect([...ctx.getImageData(400, 40, 1, 1).data]).toEqual([21, 21, 21, 255]);
  expect(ctx.getImageData(420, 40, 1, 1).data[3]).toBe(0);
});

it('recolours the inner edge of a matching outline and leaves the hole transparent', () => {
  const doc = newCanvas({ width: 96, height: 96 });
  const loop = Array.from({ length: 65 }, (_, i) => ({
    x: 48 + 32 * Math.cos(i * Math.PI / 32), y: 48 + 32 * Math.sin(i * Math.PI / 32),
  }));
  doc.frames[0].layers[0].marks.push(
    drawStroke(loop, brush('pen', { width: 10, colour: '#000000' })),
    makeFill(at, '#000000'), makeFill(at, '#ffffff'),
  );
  const ctx = context(renderDrawing(doc, { transparent: true }));
  expect(ctx.getImageData(48, 48, 1, 1).data[3]).toBe(0);
  expect(context(renderDrawing(doc)).getImageData(0, 0, 96, 96).data.every(byte => byte === 255)).toBe(true);
});

it.each(['blank', 'dots', 'grid', 'ruled'] as const)('fills every pixel on empty paper with style %s', (style) => {
  const doc = newCanvas({ width: 24, height: 24, paper: { style, spacing: 8 } });
  doc.frames[0].layers[0].marks.push(makeFill(at, '#000000', { allLayers: true }));
  for (const options of [{ preview: true }, { includeGuides: true }, { transparent: true }, { scale: 1.2 }]) {
    const image = renderDrawing(doc, options);
    const { data } = context(image).getImageData(0, 0, image.width, image.height);
    expect(data.every((byte, i) => byte === (i % 4 === 3 ? 255 : 0))).toBe(true);
  }
});

it('keeps a fill within the page when the view extends past it', () => {
  const doc = newCanvas({ width: 24, height: 24 });
  doc.frames[0].layers[0].marks.push(makeFill(at, '#000000'));
  const view = { x: -1, y: -1, width: 26, height: 26 };
  const ctx = context(renderDrawing(doc, { view }));
  expect([...ctx.getImageData(0, 1, 2, 1).data]).toEqual([0, 0, 0, 0, 0, 0, 0, 255]);
  expect([...ctx.getImageData(24, 24, 2, 1).data]).toEqual([0, 0, 0, 255, 0, 0, 0, 0]);
});

it('stops at ink on a lower layer but ignores the paper dots behind it', () => {
  const doc = newCanvas({ width: 24, height: 24, paper: { style: 'dots', spacing: 8 } });
  const { layers } = doc.frames[0];
  layers[0].marks.push(line);
  layers.push(makeLayer('Colour', [makeFill(at, '#000000', { allLayers: true })]));
  const ctx = context(renderDrawing(doc, { preview: true }));
  expect([...ctx.getImageData(8, 8, 1, 1).data]).toEqual([0, 0, 0, 255]);
  expect([...ctx.getImageData(20, 12, 1, 1).data]).toEqual([255, 255, 255, 255]);
  expect(ctx.getImageData(16, 8, 1, 1).data[0]).toBeLessThan(255);
});

it('leaves empty ink clear when alpha is locked or the fill starts outside the canvas', () => {
  const doc = newCanvas({ width: 24, height: 24, background: 'transparent' });
  for (const fill of [{ ...makeFill(at, '#000000'), preserveAlpha: true }, makeFill({ x: -1, y: 8 }, '#000000')]) {
    doc.frames[0].layers[0].marks = [fill];
    expect(context(renderDrawing(doc)).getImageData(8, 8, 1, 1).data[3]).toBe(0);
  }
});

it.each(['same layer', 'layer below', 'previous fill'])(
  'fills up to the black pen edge without a pale seam or spill (%s)',
  (placement) => {
    const doc = newCanvas({ width: 24, height: 24 });
    const { layers } = doc.frames[0];
    const { marks } = layers[0];
    marks.push(line);
    const row = () => context(renderDrawing(doc)).getImageData(9, 12, 6, 1).data;
    const before = row();
    const edge = before[4];
    expect(edge).toBeGreaterThan(0);
    expect(edge).toBeLessThan(255);
    const fill = makeFill(at, '#0000ff', { allLayers: placement === 'layer below' });
    if (fill.allLayers) layers.push(makeLayer('Colour', [fill]));
    else {
      if (placement === 'previous fill') marks.push(makeFill(at, '#ff0000'));
      marks.push(fill);
    }
    const after = row();
    expect([...after.slice(0, 8)]).toEqual([0, 0, 255, 255, 0, 0, edge, 255]);
    expect(after.slice(8)).toEqual(before.slice(8));
  },
);

it('keeps a gradient in drawing coordinates as the canvas zooms', () => {
  const doc = newCanvas({ width: 24, height: 24 });
  doc.frames[0].layers[0].marks.push(makeFill(at, {
    kind: 'linear', points: [at, { x: 20, y: 12 }], colours: ['#ff0000', '#0000ff'],
  }));
  const ctx = context(renderDrawing(doc, { scale: 3 }));
  const [red, , blue] = ctx.getImageData(36, 36, 1, 1).data;
  expect(Math.abs(red - blue)).toBeLessThan(8);
});

it('keeps the inside edge smooth all the way around a curved outline', () => {
  const doc = newCanvas({ width: 64, height: 64 });
  const points = Array.from({ length: 65 }, (_, i) => ({
    x: 32 + 22 * Math.cos(i * Math.PI / 32),
    y: 32 + 22 * Math.sin(i * Math.PI / 32),
  }));
  const { marks } = doc.frames[0].layers[0];
  marks.push(drawStroke(points, brush('pen', { width: 9, colour: '#000000' })));
  marks.push(makeFill({ x: 32, y: 32 }, '#ff0000'));
  const { data } = context(renderDrawing(doc)).getImageData(0, 0, 64, 64);
  let fringe = 0;
  for (let i = 0; i < 64 * 64; i++) {
    const radius = Math.hypot(i % 64 + 0.5 - 32, Math.floor(i / 64) + 0.5 - 32);
    if (radius < 22) fringe = Math.max(fringe, data[4 * i + 1]);
  }
  expect(fringe).toBe(0);
});

it('stops at a thin translucent stroke even with a small tolerance', () => {
  const doc = newCanvas({ width: 24, height: 24, background: 'transparent' });
  doc.frames[0].layers[0].marks.push(
    drawStroke([{ x: 12.5, y: 0 }, { x: 12.5, y: 24 }],
      brush('pen', { width: 1.5, opacity: 0.5, colour: '#000000' })),
    makeFill(at, '#ff0000', { tolerance: 0.05 }),
  );
  const { data } = context(renderDrawing(doc)).getImageData(11, 12, 3, 1);
  expect([...data]).toEqual([255, 0, 0, 255, expect.closeTo(127, -1), 0, 0, 255, 0, 0, 0, 0]);
});

it('does not copy the paper into an alpha-locked layer', () => {
  const doc = newCanvas({ width: 24, height: 24 });
  doc.frames[0].layers[0].marks.push(line, {
    ...makeFill(at, '#ff0000', { allLayers: true }), preserveAlpha: true,
  });
  const ctx = context(renderDrawing(doc));
  expect([...ctx.getImageData(4, 12, 1, 1).data]).toEqual([255, 255, 255, 255]);
});
