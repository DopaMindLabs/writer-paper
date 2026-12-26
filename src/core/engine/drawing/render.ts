import { check } from '../core/document.js';
import {
  type CanvasFactory,
  type Context,
  context,
  browserCanvas,
  paintStyle,
  fromBitmap,
} from './canvas.js';
import { adjustImage } from './effects.js';
import { floodFill } from './floodFill.js';
import {
  validateDrawing,
  marksSchema,
  type DrawingDocument,
  type Layer,
  type Mark,
  type Coord,
  type Shape,
  type TextMark,
  type Paper,
} from './model.js';
import { renderStroke } from './renderStroke.js';
import { distance } from './precision.js';

export interface RenderOptions {
  canvas?: CanvasFactory;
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
const path = (ctx: Context, points: Coord[]) => {
  ctx.beginPath();
  for (const p of points) ctx.lineTo(p.x, p.y);
};
const lineEnds = (ctx: Context, s: Shape) => {
  const [a, b] = s.points;
  if (s.kind === 'arrow') {
    const theta = Math.atan2(b.y - a.y, b.x - a.x);
    const length = Math.min(distance(a, b) / 2, s.width * 5);
    for (const angle of [theta + 0.5, theta - 0.5]) {
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - length * Math.cos(angle), b.y - length * Math.sin(angle));
    }
  }
  if (s.kind === 'scale')
    for (const p of s.points) {
      ctx.moveTo(p.x, p.y - 4);
      ctx.lineTo(p.x, p.y + 4);
    }
};
const shape = (ctx: Context, s: Shape) => {
  const [a, b] = s.points;
  ctx.lineWidth = s.width;
  ctx.strokeStyle = s.colour;
  ctx.globalAlpha = s.opacity;
  ctx.beginPath();
  if (s.kind === 'ellipse')
    ctx.ellipse(
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      Math.abs(a.x - b.x) / 2,
      Math.abs(a.y - b.y) / 2,
      0,
      0,
      Math.PI * 2,
    );
  else if (s.kind === 'rectangle' || s.kind === 'highlight')
    ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y);
  else {
    path(ctx, s.points);
    if (s.kind === 'polygon') ctx.closePath();
    lineEnds(ctx, s);
  }
  if (s.fill) {
    ctx.fillStyle = paintStyle(ctx, s.fill);
    ctx.fill();
  }
  ctx.stroke();
};
const text = (ctx: Context, m: TextMark) => {
  ctx.fillStyle = m.colour;
  ctx.textBaseline = 'top';
  ctx.font =
    (m.italic ? 'italic ' : '') + (m.bold ? 'bold ' : '') + String(m.size) + 'px ' + m.font;
  m.body.split('\n').forEach((line, i) => {
    const y = m.at.y + m.size * i * 1.2;
    ctx.fillText(line, m.at.x, y);
    if (m.underline) ctx.fillRect(m.at.x, y + m.size, ctx.measureText(line).width, m.size / 16);
  });
};
type Collect = (ctx: Context, layer?: Layer) => void;
interface RenderState {
  base: Context;
  factory: CanvasFactory;
  options: RenderOptions;
  collect?: Collect;
}
const drawMark = (ctx: Context, m: Mark, state: RenderState) => {
  if (m.matrix) ctx.transform(...m.matrix);
  if (m.kind === 'stroke') renderStroke(ctx, m, state.factory);
  else if (m.kind === 'fill') floodFill(ctx, m, state.base);
  else if (m.kind === 'text') text(ctx, m);
  else if (m.kind === 'picture') {
    const image = fromBitmap(m.pixels, state.factory);
    if (m.monochrome) adjustImage(context(image), { greyscale: true });
    ctx.globalAlpha = m.opacity;
    ctx.drawImage(image, m.at.x, m.at.y, m.width, m.height);
  } else shape(ctx, m);
};
const draw = (ctx: Context, m: Mark, state: RenderState) => {
  ctx.save();
  try {
    drawMark(ctx, m, state);
  } finally {
    ctx.restore();
  }
};

// Draw new marks over an existing frame. The caller restores the frame between previews.
export const renderOverlay = (
  ctx: Context,
  marks: Mark[],
  { scale = 1, canvas = browserCanvas }: Pick<RenderOptions, 'scale' | 'canvas'> = {},
) => {
  const result = marksSchema.safeParse(marks);
  check(result.success, 'INVALID_DOCUMENT', 'Invalid overlay');
  check(Number.isFinite(scale) && scale > 0, 'INVALID_OPTION', 'Invalid overlay scale');
  const state = { base: ctx, factory: canvas, options: { preview: true } };
  ctx.save();
  try {
    ctx.scale(scale, scale);
    for (const mark of result.data) {
      if (mark.hidden) continue;
      ctx.globalCompositeOperation = mark.preserveAlpha ? 'source-atop' : 'source-over';
      draw(ctx, mark, state);
    }
  } finally {
    ctx.restore();
  }
};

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
const layerImage = (layer: Layer, marks: Mark[], s: RenderState) => {
  const { width, height } = s.base.canvas;
  const ctx = context(s.factory(width, height));
  ctx.setTransform(s.base.getTransform());
  for (const m of marks) {
    ctx.globalCompositeOperation = m.preserveAlpha ? 'source-atop' : 'source-over';
    draw(ctx, m, s);
  }
  ctx.globalCompositeOperation = 'source-over';
  if (layer.adjust) adjustImage(ctx, layer.adjust);
  if (layer.mask) {
    ctx.globalCompositeOperation = 'destination-in';
    path(ctx, layer.mask);
    ctx.closePath();
    ctx.fill();
  }
  return ctx;
};
const composite = (s: RenderState, layers: Layer[], alpha: number) => {
  const ctx = s.base;
  let below: HTMLCanvasElement | undefined;
  for (const [i, source] of layers.entries()) {
    // When exported separately a layer has no clipping base. Keep its own pixels.
    const l = source.clip && !selectedLayer(i - 1, s.options) ? { ...source, clip: false } : source;
    const marks = marksFor(l, i, s.options);
    if (!l.visible || !marks.length) {
      below = undefined;
      continue;
    }
    if (l.clip && !below) continue;
    const buffer = layerImage(l, marks, s);
    s.collect?.(buffer, l);
    if (l.clip && below) {
      buffer.resetTransform();
      buffer.globalCompositeOperation = 'destination-in';
      buffer.drawImage(below, 0, 0);
    }
    ctx.save();
    ctx.resetTransform();
    ctx.globalAlpha = alpha * l.opacity;
    ctx.globalCompositeOperation = l.blend;
    ctx.drawImage(buffer.canvas, 0, 0);
    ctx.restore();
    below = buffer.canvas;
  }
};
const guides = (ctx: Context, paper: Paper) => {
  if (paper.style === 'blank') return;
  const { width, height } = ctx.canvas;
  const { a, e, f } = ctx.getTransform();
  const step = Math.max(4, paper.spacing * (paper.scale ? a : 1));
  const startX = ((e % step) + step) % step,
    startY = ((f % step) + step) % step;
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle = paper.colour;
  ctx.globalAlpha = paper.strength;
  for (let y = startY; y < height; y += step) {
    if (paper.style === 'dots') {
      for (let x = startX; x < width; x += step) ctx.fillRect(x - 1, y - 1, 2, 2);
    } else ctx.fillRect(0, y, width, 1);
  }
  if (paper.style === 'grid')
    for (let x = startX; x < width; x += step) ctx.fillRect(x, 0, 1, height);
  ctx.restore();
};
const onions = (s: RenderState, doc: DrawingDocument, index: number) => {
  const o = s.options.onion;
  if (!o) return;
  check(
    [o.before, o.after].every((n) => Number.isInteger(n) && n >= 0 && n <= 12) &&
      o.opacity >= 0 &&
      o.opacity <= 1,
    'INVALID_OPTION',
    'Invalid onion skin',
  );
  for (
    let i = Math.max(0, index - o.before);
    i <= Math.min(doc.frames.length - 1, index + o.after);
    i++
  ) {
    if (i !== index) composite(s, doc.frames[i].layers, o.opacity / Math.abs(i - index));
  }
};
const showGuides = (doc: DrawingDocument, o: RenderOptions) =>
  o.includeGuides ?? (o.preview === true || doc.paper.includeInExport);
const hasBackground = (doc: DrawingDocument, o: RenderOptions) =>
  !o.transparent && doc.background !== 'transparent';
const createSurface = (doc: DrawingDocument, options: RenderOptions) => {
  const factory = options.canvas ?? browserCanvas;
  const view = options.view ?? { x: 0, y: 0, width: doc.width, height: doc.height };
  const scale = options.scale ?? 1;
  const w = Math.ceil(view.width * scale),
    h = Math.ceil(view.height * scale);
  check(Number.isFinite(view.x) && Number.isFinite(view.y), 'INVALID_OPTION', 'Invalid viewport');
  check(
    scale > 0 && w > 0 && h > 0 && w * h <= 24000000 && Math.max(w, h) <= 16384,
    'INVALID_OPTION',
    'Invalid output dimensions',
  );
  const base = context(factory(w, h));
  base.scale(scale, scale);
  base.translate(-view.x, -view.y);
  if (!doc.infinite) {
    base.beginPath();
    base.rect(0, 0, doc.width, doc.height);
    base.clip();
  }
  if (hasBackground(doc, options)) {
    base.fillStyle = doc.background;
    base.fillRect(view.x, view.y, view.width, view.height);
  }
  if (showGuides(doc, options)) guides(base, doc.paper);
  return { factory, base, options };
};
export const renderScene = (
  drawing: DrawingDocument,
  options: RenderOptions,
  collect?: Collect,
) => {
  const doc = validateDrawing(drawing);
  const index = options.frame ?? 0;
  check(
    Number.isInteger(index) && index >= 0 && index < doc.frames.length,
    'INVALID_OPTION',
    'Unknown frame',
  );
  const state = createSurface(doc, options);
  if (options.preview) onions(state, doc, index);
  if (hasBackground(doc, options) || showGuides(doc, options)) collect?.(state.base);
  composite({ ...state, collect }, doc.frames[index].layers, 1);
  state.base.resetTransform();
  return state.base.canvas;
};
export const renderDrawing = (drawing: DrawingDocument, options: RenderOptions = {}) =>
  renderScene(drawing, options);
