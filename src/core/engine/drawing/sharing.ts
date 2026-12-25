import type { BlendMode } from 'ag-psd';
import { check } from '../core/document.js';
import { serializeDrawing, type DrawingDocument, type Layer } from './model.js';
import { included, selectedLayer, renderScene, type RenderOptions } from './render.js';
import { browserCanvas, context, type Context } from './canvas.js';
import { tiff } from './bitmapExport.js';
import type { DrawingExport } from './export.js';

const shareFrame = (layers: Layer[], o: DrawingExport) => {
  const selection = o.selection;
  const result: Layer[] = [];
  layers.forEach((layer, i) => {
    if (!selectedLayer(i, o)) return;
    const marks = layer.marks.filter(
      (m, j) => included(m, o) && (!selection || selection.indices.includes(j)),
    );
    result.push({ ...layer, marks, clip: layer.clip && selectedLayer(i - 1, o) });
  });
  check(result.length > 0, 'INVALID_OPTION', 'No layers to export');
  return { layers: result };
};
export const paperFile = (doc: DrawingDocument, o: DrawingExport) => {
  const single = o.selection !== undefined || o.layers !== undefined || o.frame !== undefined;
  const frames = single ? [doc.frames[o.frame ?? 0]] : doc.frames;
  check(frames[0], 'INVALID_OPTION', 'Unknown frame');
  const data = { ...doc, frames: frames.map((f) => shareFrame(f.layers, o)) };
  return new Blob([serializeDrawing(data)], { type: 'application/vnd.dopamindlabs.paper+json' });
};

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}
const edges = (ctx: Context): Area => {
  const { width, height } = ctx.canvas;
  const { data } = ctx.getImageData(0, 0, width, height);
  let x = width,
    y = height,
    right = -1,
    bottom = -1;
  for (let i = 0; i < height; i++)
    for (let j = 0; j < width; j++)
      if (data[(i * width + j) * 4 + 3]) {
        x = Math.min(x, j);
        y = Math.min(y, i);
        right = Math.max(right, j);
        bottom = Math.max(bottom, i);
      }
  return right < 0
    ? { x: 0, y: 0, width, height }
    : { x, y, width: right - x + 1, height: bottom - y + 1 };
};
export const trim = (canvas: HTMLCanvasElement, o: RenderOptions) => {
  const { x, y, width, height } = edges(context(canvas));
  const out = (o.canvas ?? browserCanvas)(width, height);
  context(out).drawImage(canvas, -x, -y);
  return out;
};
const blendMode = (mode: Layer['blend']): BlendMode => {
  if (mode === 'source-over') return 'normal';
  if (mode === 'color-burn') return 'color burn';
  if (mode === 'color-dodge') return 'color dodge';
  if (mode === 'soft-light') return 'soft light';
  if (mode === 'hard-light') return 'hard light';
  return mode;
};
const crop = (image: ImageData, area: Area) => {
  const { x, y, width, height } = area;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let row = 0; row < height; row++) {
    const start = ((y + row) * image.width + x) * 4;
    data.set(image.data.subarray(start, start + width * 4), row * width * 4);
  }
  return { data, width, height };
};
const channel = (ctx: Context, layer?: Layer) => ({
  name: layer?.name ?? 'Background',
  opacity: layer?.opacity ?? 1,
  blendMode: blendMode(layer?.blend ?? 'source-over'),
  clipping: layer?.clip ?? false,
  imageData: ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height),
});
export const layered = async (doc: DrawingDocument, o: DrawingExport) => {
  const children: ReturnType<typeof channel>[] = [];
  const canvas = renderScene(doc, o, (ctx, layer) => {
    check(
      ctx.canvas.width * ctx.canvas.height * (children.length + 1) <= 33554432,
      'EXPORT_FAILED',
      'Too many layer pixels',
    );
    children.push(channel(ctx, layer));
  });
  const area = o.trim
    ? edges(context(canvas))
    : { x: 0, y: 0, width: canvas.width, height: canvas.height };
  const { x, y, width, height } = area;
  const imageData = context(canvas).getImageData(x, y, width, height);
  const layers = children.map((c) => ({
    ...c,
    imageData: o.trim ? crop(c.imageData, area) : c.imageData,
  }));
  if (o.format === 'tiff') return tiff([imageData, ...layers.map((c) => c.imageData)]);
  const { writePsd } = await import('ag-psd');
  const bytes = writePsd(
    { width, height, imageData, children: layers },
    { generateThumbnail: false },
  );
  return new Blob([bytes], { type: 'image/vnd.adobe.photoshop' });
};
