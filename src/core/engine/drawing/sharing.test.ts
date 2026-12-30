import 'konva/napi-backend';
import Konva from 'konva';
import { createCanvas } from '@napi-rs/canvas';
import { it, expect, vi, afterEach } from 'vitest';
import { readPsd } from 'ag-psd';
import {
  newCanvas,
  makeShape,
  addPicture,
  makeLayer,
  parseDrawing,
  serializeDrawing,
  duplicateFrame,
} from '@dopamindlabs/writer-paper/drawing';
import {
  readPicture,
  exportVideo,
  exportDrawing,
  exportLayers,
} from '@dopamindlabs/writer-paper/drawing/export';

const shape = makeShape(
  'rectangle',
  [
    { x: 2, y: 2 },
    { x: 8, y: 8 },
  ],
  { fill: '#123456' },
);
const art = () => {
  const doc = newCanvas({ width: 24, height: 24 });
  doc.frames[0].layers[0].marks.push(shape);
  const top = makeLayer('Colour', [shape, { ...shape, colour: '#ff0000' }]);
  top.blend = 'soft-light';
  top.clip = true;
  top.opacity = 0.5;
  doc.frames[0].layers.push(top);
  addPicture(
    doc.frames[0],
    { width: 1, height: 1, data: Uint8ClampedArray.of(10, 20, 30, 255) },
    { purpose: 'trace' },
  );
  return doc;
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it('keeps reference pixels private by default across file types while preserving local originals', async () => {
  const doc = art();
  duplicateFrame(doc, 0);
  const saved = serializeDrawing(doc);
  const shared = await exportDrawing(doc, { format: 'paper' });
  expect(await shared.text()).not.toContain('ChQe/w==');
  expect(parseDrawing(await shared.text()).frames).toHaveLength(2);
  const full = await exportDrawing(doc, { format: 'paper', includeTraces: true });
  expect(await full.text()).toEqual(saved);
  const part = await exportDrawing(doc, {
    format: 'paper',
    selection: { layer: 1, indices: [1] },
    layers: [1],
  });
  const chosen = parseDrawing(await part.text());
  expect(chosen.frames).toHaveLength(1);
  expect(chosen.frames[0].layers).toHaveLength(1);
  expect(chosen.frames[0].layers[0].marks).toEqual([{ ...shape, colour: '#ff0000' }]);
  expect(serializeDrawing(doc)).toEqual(saved);
});
it('preserves background and compositing controls in PSD layers, including clipped ink', async () => {
  const doc = art();
  const psd = await exportDrawing(doc, { format: 'psd' });
  const decoded = readPsd(await psd.arrayBuffer(), {
    useImageData: true,
    skipLayerImageData: true,
    skipCompositeImageData: true,
  });
  expect(decoded.children?.map((l) => l.name)).toEqual(['Background', 'Ink', 'Colour']);
  expect(decoded.children?.[2].blendMode).toBe('soft light');
  expect(decoded.children?.[2].opacity).toBeCloseTo(0.5, 2);
  expect(decoded.children?.[2].clipping).toBe(true);
  for (const blend of ['hard-light', 'color-burn', 'color-dodge', 'multiply'] as const) {
    doc.frames[0].layers[1].blend = blend;
    const encoded = await exportDrawing(doc, { format: 'psd' });
    const result = readPsd(await encoded.arrayBuffer(), {
      useImageData: true,
      skipLayerImageData: true,
      skipCompositeImageData: true,
    });
    expect(result.children?.[2].blendMode).toEqual(blend.replace('-', ' '));
  }
});
it('exports separate pictures with trimmed edges in drawing order', async () => {
  const doc = art();
  const results = await exportLayers(doc, {
    format: 'png',
    layers: [1, 0, 2],
    transparent: true,
    trim: true,
  });
  expect(results.map((r) => r.name)).toEqual(['Ink', 'Colour']);
  for (const { blob } of results) {
    const view = new DataView(await blob.arrayBuffer());
    expect(view.getUint32(16)).toEqual(8);
  }
  const psd = await exportLayers(doc, { format: 'psd', trim: true, transparent: true });
  expect(new DataView(await psd[0].blob.arrayBuffer()).getUint32(18)).toBe(8);
  await expect(exportLayers(doc, { format: 'png', frame: 2 })).rejects.toThrow();
});
it('imports picture pixels and releases the decoded image even on failure', async () => {
  const close = vi.fn();
  const image = Object.assign(createCanvas(10, 8), { close });
  vi.stubGlobal('createImageBitmap', async () => image);
  expect((await readPicture(new Blob())).data.length).toBe(320);
  expect(close).toHaveBeenCalledOnce();
  vi.spyOn(Konva.Util, 'createCanvasElement').mockImplementationOnce(() => {
    throw new Error('Memory');
  });
  await expect(readPicture(new Blob())).rejects.toThrow('Memory');
  expect(close).toHaveBeenCalledTimes(2);
});
it('makes a clipped layer usable alone and keeps manually constructed references private', async () => {
  const doc = art();
  const trace = doc.frames[0].layers[2].marks[0];
  delete trace.exclude;
  const full = await exportDrawing(doc, { format: 'paper' });
  expect(await full.text()).not.toContain('ChQe/w==');
  const options = { selection: { layer: 1, indices: [0] }, transparent: true };
  const encoded = await exportDrawing(doc, { ...options, format: 'paper' });
  const selected = parseDrawing(await encoded.text());
  expect(selected.frames[0].layers[0].clip).toBe(false);
  const image = await exportDrawing(doc, { ...options, format: 'png', trim: true });
  expect(new DataView(await image.arrayBuffer()).getUint32(16)).toBe(8);
});
it('rejects a failed video recorder with track cleanup', async () => {
  const trackStop = vi.fn();
  const captureStream = () => ({ getTracks: () => [{ stop: trackStop }] });
  vi.spyOn(Konva.Util, 'createCanvasElement').mockImplementation(
    () => Object.assign(createCanvas(1, 1), { captureStream }) as unknown as HTMLCanvasElement,
  );
  vi.stubGlobal(
    'MediaRecorder',
    class {
      state = 'inactive';
      onerror = () => {};
      start() {
        this.onerror();
      }
    },
  );
  const doc = newCanvas({ width: 24, height: 24 });
  await expect(exportVideo(doc)).rejects.toThrow('Video encoding failed');
  expect(trackStop).toHaveBeenCalledOnce();
});
