import { type Context, paintStyle, inPixels } from './canvas.js';
import type { Coord, Fill } from './model.js';

const inside = 1, border = 2;

export interface FillSource {
  empty?: boolean;
  backdrop?: HTMLCanvasElement;
}

function flood({ width, height, data }: ImageData, seed: number, tolerance: number) {
  const seen = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  const colours = new Uint32Array(data.buffer);
  const transparent = data[seed * 4 + 3] === 0;
  const matches = (i: number) => {
    if (colours[i] === colours[seed] || (transparent && !data[i * 4 + 3])) return true;
    if (!tolerance) return false;
    for (let c = 0; c < 4; c++)
      if (Math.abs(data[seed * 4 + c] - data[i * 4 + c]) > tolerance * 255) return false;
    return true;
  };
  let end = 0;
  const visit = (index: number) => {
    if (seen[index]) return;
    seen[index] = matches(index) ? inside : border;
    if (seen[index] === inside) queue[end++] = index;
  };
  visit(seed);
  for (let i = 0; i < end; i++) {
    const j = queue[i];
    if (j % width > 0) visit(j - 1);
    if (j % width < width - 1) visit(j + 1);
    if (j >= width) visit(j - width);
    if (j + width < seen.length) visit(j + width);
  }
  return seen;
}

// A previous fill or a lower layer may have flattened the edge. Only replace
// the seed's share if the pixel lies between the seed and the neighbouring ink.
function seedShare(data: Uint8ClampedArray, seed: number, [edge, ink]: [number, number]) {
  if (data[ink + 3] !== 255 || data[edge + 3] !== 255) return 0;
  let dot = 0, length = 0;
  for (let c = 0; c < 3; c++) {
    const delta = data[seed + c] - data[ink + c];
    dot += delta * (data[edge + c] - data[ink + c]);
    length += delta * delta;
  }
  if (dot <= 0 || dot >= length) return 0;
  const share = dot / length;
  for (let c = 0; c < 3; c++) {
    const colour = data[ink + c] + share * (data[seed + c] - data[ink + c]);
    if (Math.abs(colour - data[edge + c]) > 1) return 0;
  }
  return share;
}

// A stroke can fade into transparency on the far side of the filled area.
// At joins, two rounded colour values can also leave an opaque speck.
function matchesInk(image: ImageData, region: Uint8Array, seed: number) {
  const { data, width } = image;
  return (i: number) => {
    const alpha = data[i * 4 + 3];
    if (!alpha || data[seed * 4 + 3] !== 255) return false;
    // Only correct opaque pixels surrounded by the flood, never cross a boundary.
    if (alpha === 255 && !(region[i] === border && region[i - 1] && region[i + 1] &&
      region[i - width] && region[i + width])) return false;
    for (let c = 0; c < 3; c++) {
      if (Math.abs(data[i * 4 + c] - data[seed * 4 + c]) * alpha > 2 * 255) return false;
    }
    return true;
  };
}

// Curves can span two antialiased pixels. Blend towards the ink once past
// the border, without ever letting an edge pixel propagate the flood.
function edgeCoverage({ data, width }: ImageData, region: Uint8Array, seed: number) {
  const transparent = data[seed * 4 + 3] === 0;
  const fraction = (i: number, dx: number, step: number) => {
    const near = i + step;
    if (!region[near]) return 0;
    if (transparent) {
      const alpha = data[i * 4 + 3];
      return alpha > data[near * 4 + 3] ? 1 - alpha / 255 : 0;
    }
    const nextX = i % width + 2 * dx;
    if (region[near] === border && (nextX < 0 || nextX >= width || region[near + step] !== inside)) return 0;
    return seedShare(data, seed * 4, [i * 4, (i - step) * 4]);
  };
  return (i: number) => {
    const alpha = data[i * 4 + 3];
    if (!alpha || (transparent && alpha === 255)) return 0;
    const x = i % width;
    let share = 0;
    for (let dy = -width; dy <= width; dy += width) {
      for (let dx = -1; dx <= 1; dx++) {
        if (x + dx < 0 || x + dx >= width) continue;
        if (!transparent && (x - dx < 0 || x - dx >= width)) continue;
        share = Math.max(share, fraction(i, dx, dx + dy));
      }
    }
    return share;
  };
}

function nearBorder(region: Uint8Array, i: number, width: number) {
  return region[i] === border || (i % width > 0 && region[i - 1] === border) ||
    (i % width < width - 1 && region[i + 1] === border) ||
    region[i - width] === border || region[i + width] === border;
}

function sampleLayers(ctx: Context, backdrop: HTMLCanvasElement, layer: ImageData) {
  ctx.save();
  ctx.resetTransform();
  ctx.globalCompositeOperation = 'destination-over';
  ctx.drawImage(backdrop, 0, 0);
  ctx.restore();
  const sample = ctx.getImageData(0, 0, layer.width, layer.height);
  ctx.putImageData(layer, 0, 0);
  return sample;
}

function pixelIndex(ctx: Context, at: Coord) {
  const { width, height } = ctx.canvas;
  const { x, y } = inPixels(ctx, at);
  if (x < 0 || y < 0 || x >= width || y >= height) return -1;
  return Math.floor(y) * width + Math.floor(x);
}

function cover(ctx: Context, fill: Fill) {
  // Extend the path one pixel past the raster so fractional zoom cannot soften
  // its edge. Restore drawing coordinates before applying a gradient.
  ctx.beginPath();
  ctx.save();
  ctx.resetTransform();
  ctx.rect(-1, -1, ctx.canvas.width + 2, ctx.canvas.height + 2);
  ctx.restore();
  ctx.fillStyle = paintStyle(ctx, fill.paint);
  ctx.fill();
}

export const floodFill = (ctx: Context, fill: Fill, source: FillSource) => {
  const seed = pixelIndex(ctx, fill.at);
  if (seed < 0) return;
  const backdrop = fill.allLayers ? source.backdrop : undefined;
  // An empty layer has no boundaries and needs no pixel readback.
  if (source.empty && !backdrop) return cover(ctx, fill);
  const { width, height } = ctx.canvas;
  const layer = ctx.getImageData(0, 0, width, height);
  const sample = backdrop ? sampleLayers(ctx, backdrop, layer) : layer;
  const region = flood(sample, seed, fill.tolerance);
  const coverage = edgeCoverage(sample, region, seed);
  const matching = matchesInk(sample, region, seed);
  cover(ctx, fill);
  const output = ctx.getImageData(0, 0, width, height);
  const original = new Uint32Array(layer.data.buffer);
  const pixels = new Uint32Array(output.data.buffer);
  const { data } = sample;
  const blend = (offset: number, share: number) => {
    const alpha = data[offset + 3] / 255;
    for (let c = 0; c < 3; c++) {
      const ink = data[offset + c];
      const paint = output.data[offset + c];
      if (alpha < 1) {
        // Premultiplied canvas channels can round by one level. Keep matching
        // paint exact so the next flood sees a single connected colour.
        const difference = Math.round((ink - paint) * alpha);
        if (Math.abs(difference) > 1) output.data[offset + c] = paint + difference;
      } else {
        // Replace only the old background's share of a flattened edge.
        output.data[offset + c] = ink + share * (paint - data[seed * 4 + c]);
      }
    }
  };
  for (let i = 0; i < pixels.length; i++) {
    if (region[i] === inside) continue;
    if (fill.preserveAlpha || !nearBorder(region, i, width)) {
      pixels[i] = original[i];
      continue;
    }
    const offset = i * 4;
    if (matching(i)) {
      output.data[offset + 3] = data[offset + 3];
      continue;
    }
    const share = coverage(i);
    if (share) blend(offset, share);
    else pixels[i] = original[i];
  }
  ctx.putImageData(output, 0, 0);
};
