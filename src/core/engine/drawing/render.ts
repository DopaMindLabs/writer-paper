import Konva from 'konva';
import { check } from './PaperError.js';
import { context, createCanvas, type Context } from './canvas.js';
import { adjustImage } from './effects.js';
import { guidesNode } from './guidesNode.js';
import { LayerCache, samplesBackdrop } from './LayerCache.js';
import { validateDrawing, type DrawingDocument, type Layer, type Mark } from './model.js';
import { createSurface, paintSurface, type View } from './surface.js';

export interface RenderOptions {
  frame?: number;
  scale?: number;
  transparent?: boolean;
  view?: { x: number; y: number; width: number; height: number };
  layers?: number[];
  selection?: { layer: number; indices: number[] };
  preview?: boolean;
  includeTraces?: boolean;
  includeGuides?: boolean;
  onion?: { before: number; after: number; opacity: number };
}
interface SceneOptions {
  cache?: LayerCache;
  /** False while a gesture is in progress. */
  keep?: boolean;
  /** Receives the background, then each layer before it is blended. */
  collect?: (ctx: Context, layer?: Layer) => void;
}
interface Scene extends SceneOptions {
  sheet: Konva.Layer;
  view: View;
  cache: LayerCache;
  keep: boolean;
  options: RenderOptions;
}

export const included = (m: Mark, o: RenderOptions) => {
  if (o.preview) return true;
  if (m.kind === 'picture' && m.purpose === 'trace') return o.includeTraces ?? m.exclude === false;
  return !m.exclude;
};
export const selectedLayer = (index: number, o: RenderOptions) =>
  (!o.selection || o.selection.layer === index) && (!o.layers || o.layers.includes(index));

export const marksFor = (layer: Layer, index: number, o: RenderOptions) => {
  const selected = o.selection;
  if (!selectedLayer(index, o)) return [];
  return layer.marks.filter(
    (m, j) => !m.hidden && included(m, o) && (!selected || selected.indices.includes(j)),
  );
};

const applyMask = (ctx: Context, mask: NonNullable<Layer['mask']>, { x, y, scale }: View) => {
  ctx.globalCompositeOperation = 'destination-in';
  ctx.beginPath();
  for (const p of mask) ctx.lineTo((p.x - x) * scale, (p.y - y) * scale);
  ctx.fill();
};

const layerImage = (layer: Layer, ink: HTMLCanvasElement, view: View) => {
  if (!layer.adjust && !layer.mask) return ink;
  // The cache keeps the plain ink, so effects go on a copy.
  const ctx = context(createCanvas(view.width, view.height));
  ctx.drawImage(ink, 0, 0);
  if (layer.adjust) adjustImage(ctx, layer.adjust);
  if (layer.mask) applyMask(ctx, layer.mask, view);
  return ctx.canvas;
};

const clipTo = (image: HTMLCanvasElement, below: HTMLCanvasElement) => {
  const ctx = context(createCanvas(image.width, image.height));
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(below, 0, 0);
  return ctx.canvas;
};

const paintLayers = (scene: Scene, layers: Layer[], opacity: number) => {
  const { sheet, options, collect, cache, view, keep } = scene;
  const stack = layers.map((source, i) => ({
    source,
    marks: source.visible ? marksFor(source, i, options) : [],
    // Exporting a layer on its own keeps its unclipped pixels.
    clip: source.clip && selectedLayer(i - 1, options),
  }));
  // Sample only this frame's ink. Paper guides and onion skins must not stop a fill.
  const lastFill = stack.findLastIndex(({ marks }, i) => i > 0 && marks.some(samplesBackdrop));
  let backdrop: Konva.Layer | undefined;
  let below: HTMLCanvasElement | undefined;
  for (const [i, { source, marks, clip }] of stack.entries()) {
    if (!marks.length || (clip && !below)) {
      below = undefined;
      continue;
    }
    const ink = cache.paint(marks, { view, keep, backdrop: backdrop?.getNativeCanvasElement() });
    let image = layerImage(source, ink, view);
    collect?.(context(image), { ...source, clip });
    if (clip && below) image = clipTo(image, below);
    const attrs = { image, opacity: source.opacity, globalCompositeOperation: source.blend };
    paintSurface(sheet, [new Konva.Image({ ...attrs, opacity: opacity * source.opacity })]);
    if (i < lastFill) {
      backdrop ??= createSurface(view);
      paintSurface(backdrop, [new Konva.Image(attrs)]);
    }
    below = image;
  }
  backdrop?.destroy();
};

const paintOnions = (scene: Scene, { frames }: DrawingDocument, index: number) => {
  const o = scene.options.onion;
  if (!o) return;
  check(
    [o.before, o.after].every((n) => Number.isInteger(n) && n >= 0 && n <= 12) &&
      o.opacity >= 0 &&
      o.opacity <= 1,
    'INVALID_OPTION',
    'Invalid onion skin',
  );
  const last = Math.min(frames.length - 1, index + o.after);
  for (let i = Math.max(0, index - o.before); i <= last; i++)
    if (i !== index) paintLayers(scene, frames[i].layers, o.opacity / Math.abs(i - index));
};

const viewOf = (doc: DrawingDocument, options: RenderOptions): View => {
  const area = options.view ?? { x: 0, y: 0, width: doc.width, height: doc.height };
  const scale = options.scale ?? 1;
  const width = Math.ceil(area.width * scale),
    height = Math.ceil(area.height * scale);
  check(Number.isFinite(area.x) && Number.isFinite(area.y), 'INVALID_OPTION', 'Invalid viewport');
  check(
    scale > 0 &&
      width > 0 &&
      height > 0 &&
      width * height <= 24000000 &&
      Math.max(width, height) <= 16384,
    'INVALID_OPTION',
    'Invalid output dimensions',
  );
  return { x: area.x, y: area.y, width, height, scale };
};

const createSheet = (doc: DrawingDocument, { x, y, scale, ...size }: View) => {
  const sheet = createSurface(size);
  // The raster rounds up at fractional zoom. Clipping it again at a fractional
  // page edge would leave the last row or column partially transparent.
  const outside = x < 0 || y < 0 || size.width > Math.ceil((doc.width - x) * scale) ||
    size.height > Math.ceil((doc.height - y) * scale);
  if (!doc.infinite && outside)
    sheet.clip({
      x: -x * scale,
      y: -y * scale,
      width: doc.width * scale,
      height: doc.height * scale,
    });
  return sheet;
};

const paintPaper = ({ sheet, view, options }: Scene, { background, paper }: DrawingDocument) => {
  const { width, height } = view;
  const nodes: Konva.Shape[] = [];
  if (!options.transparent && background !== 'transparent')
    nodes.push(new Konva.Rect({ width, height, fill: background }));
  if (options.includeGuides ?? (options.preview === true || paper.includeInExport))
    nodes.push(guidesNode(paper, view));
  paintSurface(sheet, nodes);
  return nodes.length > 0;
};

export const renderScene = (
  drawing: DrawingDocument,
  options: RenderOptions,
  { cache = new LayerCache(), keep = true, collect }: SceneOptions = {},
) => {
  const doc = validateDrawing(drawing);
  const index = options.frame ?? 0;
  check(
    Number.isInteger(index) && index >= 0 && index < doc.frames.length,
    'INVALID_OPTION',
    'Unknown frame',
  );
  const view = viewOf(doc, options);
  const sheet = createSheet(doc, view);
  const scene = { sheet, view, options, cache, keep };
  cache.begin(view);
  const hasPaper = paintPaper(scene, doc);
  if (options.preview) paintOnions(scene, doc, index);
  if (hasPaper) collect?.(context(sheet.getNativeCanvasElement()));
  paintLayers({ ...scene, collect }, doc.frames[index].layers, 1);
  if (keep) cache.trim();
  return { image: sheet.getNativeCanvasElement(), view };
};
export const renderDrawing = (drawing: DrawingDocument, options: RenderOptions = {}) =>
  renderScene(drawing, options).image;
