import { check } from '../core/document.js';
import { editSelection } from './selection.js';
import { type Adjustments, type DrawingDocument, type Frame, type Layer } from './model.js';
import { context } from './canvas.js';
import { layered, trim, paperFile } from './sharing.js';
import { renderDrawing, marksFor, type RenderOptions } from './render.js';
import { bmp } from './bitmapExport.js';
import { addPicture } from './pictures.js';
export { renderDrawing, type RenderOptions };
export { renderOverlay } from './render.js';
export { pickColour, readPicture, type CanvasFactory } from './canvas.js';
export { adjustColour } from './effects.js';
export * from './motion.js';

export type DrawingFormat = 'paper' | 'png' | 'jpeg' | 'svg' | 'pdf' | 'psd' | 'tiff' | 'bmp';
export interface DrawingExport extends Omit<RenderOptions, 'preview' | 'onion'> {
  format: DrawingFormat;
  allFrames?: boolean;
  trim?: boolean;
}
const read = (canvas: HTMLCanvasElement) =>
  context(canvas).getImageData(0, 0, canvas.width, canvas.height);
const dataUrl = (canvas: HTMLCanvasElement, type = 'image/png') => {
  const result = canvas.toDataURL(type);
  check(result.startsWith('data:' + type + ';base64,'), 'EXPORT_FAILED', 'Image encoding failed');
  return result;
};
const raster = (image: HTMLCanvasElement, type: string) => {
  const binary = atob(dataUrl(image, type).split(',')[1]);
  return new Blob([Uint8Array.from(binary, (c) => c.charCodeAt(0))], { type });
};
const svg = (canvas: HTMLCanvasElement) => {
  const size = 'width="' + String(canvas.width) + '" height="' + String(canvas.height) + '"';
  return new Blob(
    [
      '<svg xmlns="http://www.w3.org/2000/svg" ' +
        size +
        '><image ' +
        size +
        ' href="' +
        dataUrl(canvas) +
        '"/></svg>',
    ],
    { type: 'image/svg+xml' },
  );
};
const pdf = async (doc: DrawingDocument, o: DrawingExport) => {
  const { PDFDocument } = await import('pdf-lib');
  const file = await PDFDocument.create();
  const indices = o.allFrames ? doc.frames.map((_, i) => i) : [o.frame ?? 0];
  for (const frame of indices) {
    const image = await file.embedPng(dataUrl(renderDrawing(doc, { ...o, frame })));
    const factor = 72 / doc.dpi / (o.scale ?? 1);
    const width = image.width * factor,
      height = image.height * factor;
    file.addPage([width, height]).drawImage(image, { width, height });
  }
  return new Blob([new Uint8Array(await file.save())], { type: 'application/pdf' });
};
export const exportDrawing = async (
  doc: DrawingDocument,
  options: DrawingExport,
): Promise<Blob> => {
  const o = { ...options, preview: false };
  if (o.format === 'paper') return paperFile(doc, o);
  if (o.format === 'pdf') return pdf(doc, o);
  if (o.format === 'psd' || o.format === 'tiff') return layered(doc, o);
  const full = renderDrawing(doc, o);
  const image = o.trim ? trim(full, o) : full;
  if (o.format === 'bmp') return bmp(read(image));
  if (o.format === 'svg') return svg(image);
  return raster(image, o.format === 'png' ? 'image/png' : 'image/jpeg');
};
export const exportLayers = async (
  doc: DrawingDocument,
  options: DrawingExport & { format: 'png' | 'psd' | 'tiff' },
) => {
  const frame = doc.frames[options.frame ?? 0];
  check(frame, 'INVALID_OPTION', 'Unknown frame');
  const results: { index: number; name: string; blob: Blob }[] = [];
  const o = { ...options, preview: false, selection: undefined, layers: undefined, frame: 0 };
  for (const [index, layer] of frame.layers.entries()) {
    const marks = marksFor(layer, index, { ...options, preview: false });
    if (!layer.visible || !marks.length) continue;
    const isolated = { ...layer, clip: false, marks };
    const blob = await exportDrawing({ ...doc, frames: [{ layers: [isolated] }] }, o);
    results.push({ index, name: layer.name, blob });
  }
  return results;
};
export const flatten = (
  doc: DrawingDocument,
  options: RenderOptions = {},
  name = 'Merged',
): Layer => {
  const image = renderDrawing(doc, { ...options, transparent: true, includeGuides: false });
  const frame: Frame = { layers: [] };
  const layer = addPicture(frame, read(image), {
    at: { x: options.view?.x ?? 0, y: options.view?.y ?? 0 },
    width: options.view?.width ?? doc.width,
    height: options.view?.height ?? doc.height,
  });
  layer.name = name;
  return layer;
};
type Target = NonNullable<RenderOptions['selection']>;
type SelectionOptions = Pick<RenderOptions, 'frame' | 'canvas'>;
export const adjustSelection = (
  doc: DrawingDocument,
  selection: Target,
  options: SelectionOptions & { adjust: Adjustments },
) => {
  const frame = doc.frames[options.frame ?? 0];
  check(frame, 'INVALID_OPTION', 'Unknown frame');
  const layer = frame.layers[selection.layer];
  check(layer, 'INVALID_CHANGE', 'Unknown layer');
  const { indices } = selection;
  check(
    !layer.locked &&
      indices.length &&
      indices.every(
        (i) =>
          i >= 0 &&
          i < layer.marks.length &&
          Number.isInteger(i) &&
          !layer.marks[i].hidden &&
          !layer.marks[i].exclude &&
          !layer.marks[i].locked,
      ),
    'INVALID_CHANGE',
    'Invalid selection',
  );
  const marks = layer.marks.filter((_, i) => indices.includes(i));
  const isolated = {
    ...doc,
    frames: [
      {
        layers: [
          {
            ...layer,
            visible: true,
            mask: undefined,
            opacity: 1,
            blend: 'source-over' as const,
            clip: false,
            marks,
            adjust: options.adjust,
          },
        ],
      },
    ],
  };
  const image = flatten(isolated, { canvas: options.canvas }).marks[0];
  editSelection(layer, indices, 'delete');
  layer.marks.splice(Math.min(...indices), 0, image);
};
export const rasteriseSelection = (
  doc: DrawingDocument,
  selection: Target,
  options: SelectionOptions = {},
) => {
  adjustSelection(doc, selection, { ...options, adjust: {} });
};
export const mergeDown = (
  doc: DrawingDocument,
  index: number,
  options: Pick<RenderOptions, 'frame' | 'canvas'> = {},
) => {
  const frame = doc.frames[options.frame ?? 0];
  check(frame, 'INVALID_OPTION', 'Unknown frame');
  const layers = frame.layers;
  check(
    index > 0 && index < layers.length && Number.isInteger(index),
    'INVALID_OPTION',
    'Invalid layer',
  );
  const pair = layers.slice(index - 1, index + 1);
  check(
    pair.every(
      (l) => !l.locked && l.visible && l.marks.every((m) => !m.hidden && !m.exclude && !m.locked),
    ),
    'INVALID_CHANGE',
    'Locked or hidden layer',
  );
  const merged = flatten(doc, { ...options, layers: [index - 1, index] }, pair[0].name);
  layers.splice(index - 1, 2, merged);
};
