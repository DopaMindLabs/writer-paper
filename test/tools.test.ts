import { it, expect, vi } from 'vitest';
import {
  newCanvas,
  createDrawing,
  makeLayer,
  parseDrawing,
  serializeDrawing,
  makeText,
  makeShape,
  drawStroke,
  brush,
  makeTemplate,
  starter,
  annotate,
  tidyStroke,
  brushNames,
  strokePaths,
  perspectiveGrid,
  importBrush,
  curvePoints,
  project,
  paperSize,
  symmetries,
  snapToPaper,
  select,
  duplicateFrame,
  frameAt,
  saveElement,
  placeElement,
  updateGroup,
  transform,
  editSelection,
  cropToSelection,
  addPicture,
  scanSketch,
  bitmap,
  pixels,
  rgb,
  hex,
  cylindrical,
  fromCylindrical,
  harmony,
  paletteFromPixels,
  type Mark,
  type RGB,
} from '@dopamindlabs/writer-paper/drawing';
const a = { x: 1, y: 1 },
  b = { x: 11, y: 1 },
  c = { x: 11, y: 11 },
  d = { x: 1, y: 11 };
const path = [a, b, c, d, a];
const pen = brush('pen');
const image = { width: 1, height: 1, data: Uint8ClampedArray.of(10, 20, 30, 255) };
it('bounds history, does not echo no-ops and invalidates redo on a fresh edit', () => {
  const e = createDrawing();
  const listener = vi.fn();
  e.subscribe(listener);
  e.edit((draft) => {
    draft.dpi = 96;
  });
  expect(listener).not.toHaveBeenCalled();
  expect(e.undo()).toBe(false);
  for (let i = 0; i < 101; i++)
    e.edit((draft) => {
      draft.dpi = 100 + i;
    });
  expect(e.canUndo).toBe(true);
  expect(e.undo()).toBe(true);
  expect(e.canRedo).toBe(true);
  e.edit((draft) => {
    draft.dpi = 12;
  });
  expect(e.redo()).toBe(false);
  e.applyExternal(e.getDocument());
  expect(e.canUndo).toBe(true);
  e.setReadOnly(true);
  expect(() => e.undo()).toThrow();
  e.applyExternal(newCanvas());
  expect(listener.mock.lastCall?.[0].origin).toBe('external');
  expect(() => parseDrawing('bad')).toThrow();
});
it('keeps bounded page and frame settings portable', () => {
  expect(paperSize('A4')).toEqual({ width: 2480, height: 3508, dpi: 300 });
  expect(paperSize('postcard', 254, true).width).toBe(1480);
  const doc = newCanvas({ fps: 10, loop: false });
  duplicateFrame(doc, 0);
  duplicateFrame(doc, 1);
  expect(frameAt(doc, 2000)).toBe(2);
  expect(() => duplicateFrame(doc, -1)).toThrow();
  expect(() => frameAt(doc, -1)).toThrow();
  for (const kind of [
    'comic',
    'storyboard',
    'concept',
    'lecture',
    'timeline',
    'axes',
    'wide',
    'fourPanels',
  ] as const) {
    const layer = makeTemplate(kind, doc, false);
    expect(layer.marks.every((m) => !m.exclude)).toBe(true);
    doc.frames[1].layers.push(layer);
  }
  for (const kind of ['half', 'squiggle', 'blot', 'circles'] as const)
    doc.frames[0].layers.push(starter(kind, c));
  expect(parseDrawing(serializeDrawing(doc))).toEqual(doc);
});
it('snaps freehand paths to rulers, perspective vanishing points and paper lines', () => {
  expect(project(c, { kind: 'ellipse', points: [a, c] }).x).toBeCloseTo(8.071);
  expect(project(d, { kind: 'perspective', points: [a, b] })).toEqual(a);
  expect(project(c, { kind: 'perspective', points: [b, d] }, a)).toEqual(b);
  expect(project(c, { kind: 'perspective', points: [b] }, a)).toEqual(b);
  expect(project(a, { kind: 'fisheye', points: [b, c] }, a)).toEqual(a);
  expect(project(b, { kind: 'french', points: [a, b, c, d] }).x).toBeGreaterThan(1);
  expect(curvePoints([a, d, c])[64]).toEqual({ x: 3.5, y: 8.5 });
  expect(perspectiveGrid([a, d], 100)).toHaveLength(24);
  expect(() => perspectiveGrid([], 20)).toThrow();
  const p = newCanvas({ paper: { style: 'grid', spacing: 10, snap: true } }).paper;
  expect(snapToPaper(c, p)).toEqual({ x: 10, y: 10 });
  expect(snapToPaper(c, { ...p, style: 'ruled' })).toEqual({ x: 11, y: 10 });
  expect(snapToPaper(c, { ...p, snap: false })).toEqual(c);
  expect(snapToPaper(c, { ...p, style: 'blank' })).toEqual(c);
  const lines = strokePaths([a, c], pen, {
    paper: p,
    ruler: { kind: 'line', points: [a, b] },
    snapAngle: 45,
    symmetry: { mode: 'vertical', centre: a },
  });
  expect(lines).toHaveLength(2);
  expect(lines[1].points[1].x).toBeCloseTo(-8);
  expect(symmetries([b, c], { mode: 'both', centre: a })).toHaveLength(4);
  expect(symmetries([a, c], { mode: 'radial', centre: b })).toHaveLength(6);
  expect(
    symmetries([a, c], { mode: 'mirror', centre: { x: 1, y: 4 }, angle: 0, stopAtLine: true })[0],
  ).toHaveLength(1);
  expect(strokePaths([a, b], pen)[0].points).toEqual([a, b]);
});
it('tidies shapes only when requested', () => {
  expect(tidyStroke([a, b], pen).kind).toBe('line');
  expect(tidyStroke([...path, b, a], pen).kind).toBe('rectangle');
  const circle = Array.from({ length: 25 }, (_, i) => ({
    x: Math.cos((i * Math.PI) / 12),
    y: Math.sin((i * Math.PI) / 12),
  }));
  expect(tidyStroke(circle, pen).kind).toBe('ellipse');
  expect(tidyStroke([a, d, b], pen).kind).toBe('stroke');
  expect(tidyStroke([...path, { x: 6, y: 6 }, a], pen).kind).toBe('stroke');
  for (const name of brushNames) {
    const preset = brush(name);
    expect(importBrush(JSON.stringify(preset))).toEqual(preset);
  }
  expect(() => importBrush('{}')).toThrow();
});
it('preserves channels across both colour wheels and ignores transparent pixels', () => {
  for (const value of [
    '#ff0000',
    '#00ff00',
    '#0000ff',
    '#888888',
    '#ffffff',
    '#231020',
    '#c0fefe',
  ]) {
    for (const model of ['hsl', 'hsv'] as const)
      expect(hex(fromCylindrical(cylindrical(rgb(value), model), model))).toEqual(value);
  }
  expect(() => rgb('blue')).toThrow();
  expect(harmony('#123456', 'four')).toHaveLength(4);
  const colours: RGB[] = [
    [0, 0, 0],
    [255, 255, 255],
  ];
  expect(
    paletteFromPixels(Uint8ClampedArray.of(...colours[0], 255, ...colours[1], 255, 0, 0, 0, 0), 1),
  ).toEqual(['#000000']);
});
it('isolates copied objects, groups, transformed masks and frame crops', () => {
  const doc = newCanvas();
  const f = doc.frames[0];
  const marks: Mark[] = [
    drawStroke(path, pen),
    makeText('A', a),
    makeShape('line', [a, d]),
    { kind: 'fill', paint: '#010203', at: a, allLayers: true, tolerance: 0 },
  ];
  f.layers[0] = makeLayer('Ink', marks);
  f.layers[0].group = 'Lab';
  f.layers[0].mask = path;
  addPicture(f, image);
  const element = saveElement(f, [0, 1]);
  placeElement(f, element, { angle: 90, sx: -1, sy: 2, dy: 3 });
  placeElement(f, element);
  expect(f.layers[2].mask?.[0].x).toBeCloseTo(-2);
  updateGroup(f, 'Lab', { opacity: 0.4 });
  expect(f.layers[2].opacity).toBe(0.4);
  expect(element[0].opacity).toBe(1);
  const layer = f.layers[0];
  expect(
    select(layer, {
      lasso: [
        { x: 0, y: 0 },
        { x: 55, y: 0 },
        { x: 55, y: 55 },
        { x: 0, y: 55 },
      ],
    }),
  ).toEqual([0, 1, 2, 3]);
  expect(
    select(layer, {
      lasso: [
        { x: 50, y: 50 },
        { x: 100, y: 50 },
        { x: 50, y: 100 },
      ],
    }),
  ).toEqual([]);
  expect(select(layer, { colour: '#010203', mode: 'subtract', existing: [0, 3] })).toEqual([0]);
  expect(select(layer, { mode: 'invert', existing: [0, 1, 2] })).toEqual([3]);
  expect(select(layer, { mode: 'add', colour: '#161616', existing: [3] })).toEqual([3, 0, 1, 2]);
  expect(select(f.layers[1], { colour: '#161616' })).toEqual([]);
  expect(select(f.layers[1], { lasso: path })).toEqual([0]);
  transform(layer, [1], { matrix: [1, 0, 1, 1, 0, 0] });
  transform(layer, [1], { dx: 2 });
  expect(editSelection(layer, [0], 'duplicate')).toHaveLength(1);
  expect(editSelection(layer, [1], 'cut')[0].kind).toBe('text');
  const item = layer.marks[0];
  item.locked = true;
  item.hidden = true;
  expect(select(layer)).not.toContain(0);
  expect(() => transform(layer, [0], {})).toThrow();
  cropToSelection(doc, layer, [3]);
  expect(doc.width).toBe(10);
  expect(doc.height).toBe(10);
  expect(layer.mask?.[0]).toEqual({ x: 0, y: 0 });
  expect(() => cropToSelection(doc, layer, [])).toThrow();
});
it('rectifies camera pixels and rejects mismatched image lengths and invalid coordinates', () => {
  const data = Uint8ClampedArray.of(
    0,
    0,
    0,
    255,
    0,
    255,
    0,
    255,
    0,
    0,
    255,
    255,
    255,
    255,
    255,
    255,
  );
  const pic = { width: 2, height: 2, data };
  expect(pixels(bitmap(pic))).toEqual(pic);
  expect(
    scanSketch(pic, [{ x: 0, y: 0 }, { x: 1, y: 0 }, a, { x: 0, y: 1 }], { clean: true }),
  ).toEqual(pic);
  expect(() => bitmap({ ...pic, width: 3 })).toThrow();
  expect(() => scanSketch(pic, [a, a, a, a])).toThrow();
  const doc = newCanvas();
  addPicture(doc.frames[0], image, { purpose: 'trace' });
  for (const kind of ['label', 'number', 'scale', 'box', 'highlight', 'arrow'] as const)
    doc.frames[0].layers[0].marks.push(...annotate(kind, [a, b]));
  const encoded = serializeDrawing(doc);
  expect(parseDrawing(encoded)).toEqual(doc);
  expect(() => parseDrawing(encoded.replace('ChQe/w==', 'ab=='))).toThrow();
});
