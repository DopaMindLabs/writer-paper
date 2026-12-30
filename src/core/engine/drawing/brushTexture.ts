import { context, createCanvas, fromBitmap, type Context } from './canvas.js';
import { randomSource } from './dabs.js';
import type { BrushPreset } from './model.js';

const size = 128;
const turn = (2 * Math.PI) / size;
type TextureName = Exclude<Extract<BrushPreset['texture'], string>, 'none'>;

const grain: Record<TextureName, (x: number, y: number, random: () => number) => number> = {
  grain: (_x, _y, random) => random(),
  plaster: (_x, _y, random) => random() ** 2,
  canvas: (x, y) => Math.abs(Math.sin(x * turn * 8) * Math.cos(y * turn * 8)),
  wood: (x, y) => 0.5 + 0.5 * Math.sin(x * turn * 16 + Math.sin(y * turn * 2) * 3),
};
const tiles = new Map<string, HTMLCanvasElement>();

const textureTile = (name: TextureName, invert: boolean) => {
  const key = name + String(invert);
  const existing = tiles.get(key);
  if (existing) return existing;
  const ctx = context(createCanvas(size, size));
  const image = ctx.createImageData(size, size);
  const random = randomSource(1);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const value = grain[name](x, y, random);
      image.data[4 * (y * size + x) + 3] = 255 * (invert ? 1 - value : value);
    }
  ctx.putImageData(image, 0, 0);
  tiles.set(key, ctx.canvas);
  return ctx.canvas;
};

/** Cuts the texture out of finished ink. A bitmap texture replaces the ink colour. */
export const applyTexture = (ctx: Context, brush: BrushPreset) => {
  const { texture, scale, depth, invert } = brush;
  if (texture === 'none') return;
  const custom = typeof texture === 'object';
  const pattern = ctx.createPattern(
    custom ? fromBitmap(texture) : textureTile(texture, invert),
    'repeat',
  );
  if (!pattern) return;
  const { a, b, c, d, e, f } = ctx.getTransform();
  pattern.setTransform({ a: a * scale, b: b * scale, c: c * scale, d: d * scale, e, f });
  ctx.save();
  ctx.resetTransform();
  ctx.globalCompositeOperation = custom ? 'source-in' : 'destination-out';
  ctx.globalAlpha = custom ? 1 : depth;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
};
