import { context } from './context.fixture';
import { createCanvas } from '@napi-rs/canvas';
import { it, expect, vi, afterEach } from 'vitest';
import { readPsd } from 'ag-psd';
import { PDFDocument } from 'pdf-lib';
import {
  addPicture,
  makeText,
  makeShape,
  makeLayer,
  newCanvas,
  drawStroke,
  brush,
  brushNames,
  bitmap,
  annotate,
  duplicateFrame,
  createDrawing,
  type Coord,
  type DrawingDocument,
} from '@dopamindlabs/writer-paper/drawing';
import {
  renderDrawing,
  renderOverlay,
  adjustColour,
  pickColour,
  mergeDown,
  exportDrawing,
  recordTimeLapse,
  timeLapseAt,
  exportVideo,
} from '@dopamindlabs/writer-paper/drawing/export';
const canvas = (w: number, h: number) => createCanvas(w, h) as unknown as HTMLCanvasElement;
const a = { x: 4, y: 4 },
  b = { x: 20, y: 20 };
const bounds: [Coord, Coord] = [a, b];
const red = makeShape('rectangle', bounds, { fill: '#ff0000' });
const blank = () => newCanvas({ width: 32, height: 32, background: 'transparent' });
const pixel = (out: HTMLCanvasElement, x = 10, y = 10) =>
  Array.from(context(out).getImageData(x, y, 1, 1).data);
const output = (doc: DrawingDocument) => renderDrawing(doc, { canvas });
afterEach(() => {
  vi.unstubAllGlobals();
});
it('renders every brush tip and seeded variation reproducibly', () => {
  const texture = bitmap({ width: 1, height: 1, data: Uint8ClampedArray.of(255, 0, 0, 255) });
  const changes = { size: 0.2, angle: 0.5, position: 0.15, opacity: 0.2, colour: 0.5 };
  const path = [{ ...a, pressure: 0.1, tiltX: 30, tiltY: -10, twist: 10 }, b];
  const doc = blank();
  const layer = doc.frames[0].layers[0];
  for (const name of brushNames) {
    layer.marks = [
      red,
      drawStroke(path, brush(name, { twist: true, tilt: true, variation: changes })),
    ];
    const one = output(doc).toDataURL();
    expect(output(doc).toDataURL()).toEqual(one);
  }
  for (const pattern of ['wood', 'plaster', texture] as const) {
    layer.marks = [drawStroke(path, brush('pen', { texture: pattern, invert: true, depth: 1 }))];
    expect(output(doc).width).toBe(32);
  }
  layer.marks = [drawStroke([a], brush('pen', { width: 10, tip: texture }))];
  expect(pixel(output(doc), 4, 4)[0]).toBe(255);
  layer.marks = [drawStroke([a], brush('pen', { width: 10, tilt: true, twist: true }))];
  expect(pixel(output(doc), 4, 4)[3]).toBe(255);
});
it('fills only the connected region and samples other layers when requested', () => {
  const doc = blank();
  const layer = doc.frames[0].layers[0];
  layer.marks = [red];
  const at = { x: 10, y: 10 };
  const bucket = { kind: 'fill' as const, at, paint: '#0000ff', tolerance: 0, allLayers: true };
  doc.frames[0].layers.push(makeLayer('Above', [bucket]));
  const out = output(doc);
  expect(pixel(out)).toEqual([0, 0, 255, 255]);
  expect(pixel(out, 26, 26)[3]).toBe(0);
  bucket.allLayers = false;
  expect(pixel(output(doc), 26, 26)[3]).toBe(255);
  bucket.at = { x: -1, y: 0 };
  expect(pixel(output(doc))).toEqual([255, 0, 0, 255]);
});
it('renders annotations and layered objects with masks, adjustment, guides and frame previews', () => {
  const doc = blank();
  const base = doc.frames[0].layers[0];
  base.marks = [red];
  const top = makeLayer('top', [makeShape('ellipse', bounds, { fill: '#00ff00' })]);
  doc.frames[0].layers.push(top);
  top.mask = [a, { x: 13, y: 4 }, { x: 13, y: 20 }, { x: 4, y: 20 }];
  top.clip = true;
  expect(pixel(output(doc))).toEqual([0, 255, 0, 255]);
  expect(pixel(output(doc), 16, 10)).toEqual([255, 0, 0, 255]);
  expect(pickColour(context(output(doc)), { x: 10, y: 10 })).toBe('#00ff00');
  base.visible = false;
  expect(pixel(output(doc))[3]).toBe(0);
  base.visible = true;
  top.clip = false;
  top.adjust = {
    blur: 1,
    sharpen: 0.4,
    greyscale: true,
    invert: true,
    shadows: [0, 0, 0],
    contrast: 0.2,
  };
  top.alphaLock = true;
  top.marks.push({
    ...makeText('A\nB', a, { italic: true, underline: true, bold: true }),
    matrix: [1, 0, 0, 1, 1, 1],
  });
  for (const kind of ['arrow', 'scale', 'box', 'highlight', 'number', 'label'] as const)
    top.marks.push(...annotate(kind, bounds, '1'));
  top.marks.push(
    makeShape('polygon', [a, b, { x: 10, y: 2 }], {
      fill: { kind: 'linear', points: bounds, colours: ['#ffee00', '#aaffff'] },
    }),
  );
  top.marks.push(
    makeShape('rectangle', bounds, {
      fill: { kind: 'radial', points: bounds, colours: ['#000000', '#aaffff'] },
    }),
  );
  expect(output(doc).height).toBe(32);
  expect(adjustColour([0, 0, 0], { shadows: [1, 0, 0] })).toEqual([255, 0, 0]);
  expect(adjustColour([255, 255, 255], { highlights: [-1, -1, 0] })).toEqual([0, 0, 255]);
  expect(
    adjustColour([128, 128, 128], {
      midtones: [0, 0, 0],
      saturation: 0,
      lightness: 0,
      hue: 0,
      brightness: 0,
    }),
  ).toEqual([128, 128, 128]);
  duplicateFrame(doc, 0);
  doc.frames[1].layers = [makeLayer('empty')];
  const options = { canvas, preview: true, frame: 1, onion: { before: 1, after: 0, opacity: 0.5 } };
  expect(pixel(renderDrawing(doc, options))[3]).toBeGreaterThan(0);
  expect(pixel(renderDrawing(doc, { ...options, preview: false }))[3]).toBe(0);
  doc.paper = { ...doc.paper, strength: 1, style: 'grid', scale: false, spacing: 10 };
  expect(pixel(renderDrawing(doc, { canvas, preview: true, frame: 1 }))[3]).toBe(255);
  doc.paper.style = 'dots';
  doc.paper.scale = true;
  doc.infinite = true;
  expect(
    pixel(
      renderDrawing(doc, {
        canvas,
        includeGuides: true,
        frame: 1,
        view: { x: -10, y: -10, width: 32, height: 32 },
      }),
    )[3],
  ).toBe(255);
  expect(() => renderDrawing(doc, { canvas, frame: 3 })).toThrow();
  expect(() => renderDrawing(doc, { canvas, scale: 999 })).toThrow();
});
it('merges composited pixels, exports only selected marks and decodes multipage and layered files', async () => {
  const doc = blank();
  doc.frames[0].layers[0].marks = [red];
  addPicture(
    doc.frames[0],
    { width: 1, height: 1, data: Uint8ClampedArray.of(0, 0, 255, 255) },
    { monochrome: true, width: 32, height: 32 },
  );
  const selection = { layer: 0, indices: [0] };
  expect(pixel(renderDrawing(doc, { canvas, selection }))).toEqual([255, 0, 0, 255]);
  const psd = await exportDrawing(doc, { format: 'psd', canvas });
  const decoded = readPsd(await psd.arrayBuffer(), {
    useImageData: true,
    skipLayerImageData: true,
    skipCompositeImageData: true,
  });
  expect(decoded.children?.map((l) => l.name)).toEqual(['Ink', 'image']);
  const trimmed = await exportDrawing(doc, {
    format: 'svg',
    canvas,
    trim: true,
    transparent: true,
    selection,
  });
  expect(await trimmed.text()).toContain('width="18"');
  expect(
    await (await exportDrawing(doc, { format: 'svg', canvas, trim: true, layers: [] })).text(),
  ).toContain('width="32"');
  expect(() => mergeDown(doc, 0, { canvas })).toThrow();
  const before = pixel(output(doc));
  mergeDown(doc, 1, { canvas });
  expect(doc.frames[0].layers).toHaveLength(1);
  expect(pixel(output(doc))).toEqual(before);
  duplicateFrame(doc, 0);
  const pdf = await exportDrawing(doc, { format: 'pdf', allFrames: true, canvas });
  expect((await PDFDocument.load(await pdf.arrayBuffer())).getPageCount()).toBe(2);
  const tiff = new DataView(
    await (await exportDrawing(doc, { format: 'tiff', canvas })).arrayBuffer(),
  );
  expect(tiff.getUint16(2, true)).toBe(42);
  expect(tiff.getUint32(10 + 12 * tiff.getUint16(8, true), true)).toBeGreaterThan(8);
});
it('records only while active and stops both recording and video tracks', async () => {
  const editor = createDrawing(blank());
  let t = 100;
  const recorder = recordTimeLapse(editor, () => t);
  const add = () => {
    t++;
    editor.edit((d) => {
      d.dpi++;
    });
  };
  add();
  recorder.pause();
  add();
  recorder.resume();
  add();
  const sequence = recorder.stop();
  add();
  expect(sequence.map((e) => e.time)).toEqual([0, 1, 3]);
  expect(timeLapseAt(sequence, 2).dpi).toBe(97);
  expect(() => timeLapseAt([], 0)).toThrow();
  const stop = vi.fn();
  const video = (w: number, h: number) =>
    Object.assign(canvas(w, h), { captureStream: () => ({ getTracks: () => [{ stop }] }) });
  vi.stubGlobal(
    'MediaRecorder',
    class {
      state = 'inactive';
      mimeType = 'video/webm';
      onstop = () => {};
      ondataavailable: (chunk: { data: Blob }) => void = () => {};
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        this.ondataavailable({ data: new Blob(['done']) });
        this.onstop();
      }
    },
  );
  const out = await exportVideo(sequence, { canvas: video, durationMs: 40 });
  expect(await out.text()).toBe('done');
  expect(stop).toHaveBeenCalledOnce();
  const signal = AbortSignal.abort();
  await expect(exportVideo(editor.getDocument(), { canvas: video, signal })).rejects.toThrow();
  expect(stop).toHaveBeenCalledTimes(2);
  await expect(exportVideo(sequence, { canvas: video, realTime: true })).resolves.toHaveProperty(
    'type',
    'video/webm',
  );
  await expect(exportVideo(sequence, { canvas, durationMs: 500 })).rejects.toThrow('WebM');
  expect(recordTimeLapse(editor).stop()).toHaveLength(1);
  await expect(exportVideo(editor.getDocument(), { canvas: video })).resolves.toHaveProperty(
    'type',
    'video/webm',
  );
});

it('paints live marks over existing pixels and restores the transform', () => {
  const out = output(blank());
  const ctx = context(out);
  renderOverlay(ctx, [{ ...red, hidden: true }, { ...red, preserveAlpha: true }]);
  expect(pixel(out)[3]).toBe(0);
  renderOverlay(ctx, [red], { scale: 0.5, canvas });
  expect(pixel(out, 6, 6)).toEqual([255, 0, 0, 255]);
  expect(pixel(out, 18, 18)[3]).toBe(0);
  expect(ctx.getTransform().a).toBe(1);
  expect(() => renderOverlay(ctx, [{ ...red, width: -1 }])).toThrow();
  expect(() => renderOverlay(ctx, [red], { scale: 0 })).toThrow();
});
