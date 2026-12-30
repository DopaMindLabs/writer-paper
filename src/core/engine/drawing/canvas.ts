import Konva from 'konva';
import { check } from './PaperError.js';
import type { Bitmap, Coord, Paint } from './model.js';
import { pixels } from './pictures.js';

export type Context = CanvasRenderingContext2D;
export const createCanvas = (width: number, height: number) => {
  const canvas = Konva.Util.createCanvasElement();
  canvas.width = width;
  canvas.height = height;
  return canvas;
};
export const context = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext('2d');
  check(ctx, 'RENDER_FAILED', 'A 2D context is required');
  return ctx;
};
export const readPicture = async (source: Blob) => {
  const image = await createImageBitmap(source);
  try {
    const { width, height } = image;
    check(
      width * height <= 9437184 && width <= 32768 && height <= 32768,
      'INVALID_OPTION',
      'Picture too large',
    );
    const ctx = context(createCanvas(width, height));
    ctx.drawImage(image, 0, 0);
    return ctx.getImageData(0, 0, width, height);
  } finally {
    image.close();
  }
};
export const fromBitmap = (b: Bitmap) => {
  const ctx = context(createCanvas(b.width, b.height));
  const image = ctx.createImageData(b.width, b.height);
  image.data.set(pixels(b).data);
  ctx.putImageData(image, 0, 0);
  return ctx.canvas;
};
export const paintStyle = (ctx: Context, paint: Paint) => {
  if (typeof paint === 'string') return paint;
  const [a, b] = paint.points;
  const gradient =
    paint.kind === 'linear'
      ? ctx.createLinearGradient(a.x, a.y, b.x, b.y)
      : ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, Math.hypot(a.x - b.x, a.y - b.y));
  paint.colours.forEach((v, i) => {
    gradient.addColorStop(i / (paint.colours.length - 1), v);
  });
  return gradient;
};
export const inPixels = (ctx: Context, p: Coord) => {
  const { a, b, c, d, e, f } = ctx.getTransform();
  return { x: p.x * a + p.y * c + e, y: p.x * b + p.y * d + f };
};
