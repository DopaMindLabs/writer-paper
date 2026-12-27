import { type Context, paintStyle, inPixels } from './canvas.js';
import type { Fill } from './model.js';
const matches = (data: Uint8ClampedArray, seed: number, tolerance: number) => (index: number) => {
  for (let c = 0; c < 4; c++)
    if (Math.abs(data[seed * 4 + c] - data[index * 4 + c]) > tolerance * 255) return false;
  return true;
};
const flood = (image: ImageData, seed: number, tolerance: number) => {
  const { width, height, data } = image;
  const seen = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  const match = matches(data, seed, tolerance);
  let end = 0;
  const visit = (index: number) => {
    if (!seen[index] && match(index)) {
      seen[index] = 1;
      queue[end++] = index;
    }
  };
  visit(seed);
  for (let i = 0; i < end; i++) {
    const j = queue[i];
    if (j % width > 0) visit(j - 1);
    if (j % width < width - 1) visit(j + 1);
    if (j >= width) visit(j - width);
    if (j + width < seen.length) visit(j + width);
  }
  return queue.subarray(0, end);
};
export const floodFill = (ctx: Context, fill: Fill, backdrop: HTMLCanvasElement) => {
  const { width, height } = ctx.canvas;
  const pt = inPixels(ctx, fill.at);
  if (pt.x < 0 || pt.y < 0 || pt.x >= width || pt.y >= height) return;
  const layer = ctx.getImageData(0, 0, width, height);
  if (fill.allLayers) {
    ctx.save();
    ctx.resetTransform();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.drawImage(backdrop, 0, 0);
    ctx.restore();
  }
  const region = flood(
    ctx.getImageData(0, 0, width, height),
    Math.floor(pt.y) * width + Math.floor(pt.x),
    fill.tolerance,
  );
  ctx.fillStyle = paintStyle(ctx, fill.paint);
  ctx.resetTransform();
  ctx.fillRect(0, 0, width, height);
  const source = ctx.getImageData(0, 0, width, height).data;
  for (const i of region) layer.data.set(source.subarray(4 * i, 4 * i + 4), 4 * i);
  ctx.putImageData(layer, 0, 0);
};
