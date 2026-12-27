import { z } from 'zod';
import { check } from './PaperError.js';

const unit = z.number().min(0).max(1);
const dim = z.int().min(1).max(32768);
const coord = z.number().min(-1e8).max(1e8);
const size = z.number().min(0.01).max(32768);
const colour = z.string().regex(/^#[0-9a-f]{6}$/i);
const name = z.string().min(1).max(256);
const point = z.strictObject({ x: coord, y: coord });
const sample = point.extend({
  pressure: unit.optional(),
  tiltX: z.number().min(-90).max(90).optional(),
  tiltY: z.number().min(-90).max(90).optional(),
  twist: z.number().min(0).max(360).optional(),
});
const path = z.array(sample).min(1).max(100000);
const pair = z.tuple([point, point]);
const bitmap = z
  .strictObject({
    width: dim,
    height: dim,
    rgba: z
      .string()
      .max(48 * 1024 * 1024)
      .regex(/^[A-Za-z0-9+/]*={0,2}$/),
  })
  .refine(
    (b) =>
      b.rgba.length === 4 * Math.ceil((b.width * b.height * 4) / 3) &&
      (b.rgba.length * 3) / 4 - (b.rgba.endsWith('==') ? 2 : Number(b.rgba.endsWith('='))) ===
        b.width * b.height * 4,
    'Invalid pixel buffer',
  );

const curve = z.array(unit).min(2).max(32);
const dynamics = z.strictObject({
  size: unit,
  angle: unit,
  position: unit,
  opacity: unit,
  colour: unit,
});
export const brushSchema = z.strictObject({
  name,
  colour,
  width: size,
  opacity: unit,
  flow: unit,
  hardness: unit,
  spacing: z.number().min(0.01).max(4),
  roundness: z.number().min(0.01).max(1),
  angle: coord,
  follow: z.boolean(),
  tip: z.enum(['round', 'flat', 'bristle', 'speckle', 'glow', 'smudge', 'erase']).or(bitmap),
  texture: z.enum(['none', 'grain', 'wood', 'canvas', 'plaster']).or(bitmap),
  scale: size,
  depth: unit,
  invert: z.boolean(),
  pressure: z.strictObject({ size: curve, opacity: curve, flow: curve }),
  tilt: z.boolean(),
  twist: z.boolean(),
  variation: dynamics,
  steadiness: unit,
});
const gradient = z.strictObject({
  kind: z.enum(['linear', 'radial']),
  points: pair,
  colours: z.array(colour).min(2).max(32),
});
const paint = colour.or(gradient);
const matrix = z.tuple([coord, coord, coord, coord, coord, coord]);
const attributes = {
  preserveAlpha: z.boolean().optional(),
  matrix: matrix.optional(),
  locked: z.boolean().optional(),
  hidden: z.boolean().optional(),
  exclude: z.boolean().optional(),
};
const shape = z.strictObject({
  ...attributes,
  kind: z.enum(['rectangle', 'ellipse', 'line', 'polygon', 'arrow', 'scale', 'highlight']),
  points: path.refine((p) => p.length > 1),
  width: size,
  colour,
  fill: paint.optional(),
  opacity: unit,
});
const text = z.strictObject({
  ...attributes,
  kind: z.literal('text'),
  at: point,
  body: z.string().max(8192),
  font: z.string().regex(/^[\p{L}\d _-]{1,80}$/u),
  size,
  colour,
  bold: z.boolean(),
  italic: z.boolean(),
  underline: z.boolean(),
});
const picture = z.strictObject({
  ...attributes,
  kind: z.literal('picture'),
  pixels: bitmap,
  at: point,
  width: size,
  height: size,
  opacity: unit,
  monochrome: z.boolean(),
  purpose: z.enum(['trace', 'annotate', 'image']),
});
const stroke = z.strictObject({
  ...attributes,
  kind: z.literal('stroke'),
  brush: brushSchema,
  points: path,
  seed: z.uint32(),
});
const bucket = z.strictObject({
  ...attributes,
  kind: z.literal('fill'),
  at: point,
  paint,
  tolerance: unit,
  allLayers: z.boolean(),
});
const mark = z.discriminatedUnion('kind', [shape, text, picture, stroke, bucket]);

// Marks never change once saved, so an edit only checks the new ones.
const savedMarks = new WeakSet<object>();
const savedMark = z.custom<z.infer<typeof mark>>(
  (value) => typeof value === 'object' && value !== null && savedMarks.has(value),
);
export const marksSchema = z.array(savedMark.or(mark)).max(25000);
const balance = z.tuple([
  z.number().min(-1).max(1),
  z.number().min(-1).max(1),
  z.number().min(-1).max(1),
]);
const signed = z.number().min(-1).max(1);
const adjustment = z.strictObject({
  hue: coord.optional(),
  saturation: signed.optional(),
  lightness: signed.optional(),
  brightness: signed.optional(),
  contrast: signed.optional(),
  shadows: balance.optional(),
  midtones: balance.optional(),
  highlights: balance.optional(),
  blur: z.number().min(0).max(64).optional(),
  sharpen: unit.optional(),
  greyscale: z.boolean().optional(),
  invert: z.boolean().optional(),
});
const layer = z.strictObject({
  name,
  visible: z.boolean(),
  locked: z.boolean(),
  opacity: unit,
  alphaLock: z.boolean(),
  clip: z.boolean(),
  blend: z.enum([
    'source-over',
    'multiply',
    'screen',
    'overlay',
    'darken',
    'lighten',
    'soft-light',
    'hard-light',
    'color-burn',
    'color-dodge',
    'difference',
    'exclusion',
    'hue',
    'saturation',
    'color',
    'luminosity',
  ]),
  group: name.optional(),
  label: colour.optional(),
  mask: path.optional(),
  adjust: adjustment.optional(),
  marks: marksSchema,
});
const frame = z.strictObject({ layers: z.array(layer).min(1).max(256) });
export const paperSchema = z.strictObject({
  style: z.enum(['blank', 'dots', 'ruled', 'grid']),
  spacing: size,
  strength: unit,
  colour,
  scale: z.boolean(),
  snap: z.boolean(),
  includeInExport: z.boolean(),
});
export const paletteSchema = z.strictObject({
  name,
  colours: z.array(colour).min(1).max(256),
  favourite: z.boolean().optional(),
  collection: name.optional(),
});
export type Palette = z.infer<typeof paletteSchema>;
const schema = z.strictObject({
  version: z.literal(2),
  width: dim,
  height: dim,
  dpi: z.number().min(1).max(9600),
  infinite: z.boolean(),
  background: colour.or(z.literal('transparent')),
  paper: paperSchema,
  frames: z.array(frame).min(1).max(1000),
  fps: z.number().min(1).max(120),
  loop: z.boolean(),
  palettes: z.array(paletteSchema).max(256),
  brushes: z.array(brushSchema).max(256),
});
export type DrawingDocument = z.infer<typeof schema>;
export type Frame = z.infer<typeof frame>;
export type Layer = z.infer<typeof layer>;
export type Mark = z.infer<typeof mark>;
export type Shape = z.infer<typeof shape>;
export type TextMark = z.infer<typeof text>;
export type Picture = z.infer<typeof picture>;
export type Paint = z.infer<typeof paint>;
export type Fill = z.infer<typeof bucket>;
export type StrokeMark = z.infer<typeof stroke>;
export type BrushPreset = z.infer<typeof brushSchema>;
export type Sample = z.infer<typeof sample>;
export type Coord = z.infer<typeof point>;
export type Matrix = z.infer<typeof matrix>;
export type Paper = z.infer<typeof paperSchema>;
export type Adjustments = z.infer<typeof adjustment>;
export type Bitmap = z.infer<typeof bitmap>;

export const validateDrawing = (value: unknown): DrawingDocument => {
  const result = schema.safeParse(value);
  check(result.success, 'INVALID_DOCUMENT', 'Invalid drawing');
  return result.data;
};
const freeze = (data: object) => {
  const pending = [data];
  let current: object | undefined;
  while ((current = pending.pop()) !== undefined) {
    for (const item of Object.values(current) as unknown[])
      if (item && typeof item === 'object' && !savedMarks.has(item)) pending.push(item);
    Object.freeze(current);
  }
};
export const saveDrawing = (drawing: DrawingDocument) => {
  const saved = validateDrawing(drawing);
  freeze(saved);
  for (const { layers } of saved.frames)
    for (const { marks } of layers) for (const item of marks) savedMarks.add(item);
  return saved;
};
const limit = 64 * 1024 * 1024;
export const parseDrawing = (json: string): DrawingDocument => {
  check(json.length <= limit, 'INVALID_DOCUMENT', 'Drawing exceeds file limit');
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    check(false, 'INVALID_DOCUMENT', 'Malformed drawing');
  }
  return validateDrawing(value);
};
export const serializeDrawing = (drawing: DrawingDocument) => {
  const json = JSON.stringify(validateDrawing(drawing));
  check(json.length <= limit, 'INVALID_DOCUMENT', 'Drawing exceeds file limit');
  return json;
};
