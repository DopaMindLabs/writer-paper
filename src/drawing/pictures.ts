import { check } from '../core/document.js';
import { makeLayer } from './document.js';
import type { Bitmap, Coord, Frame, Picture, DrawingDocument } from './model.js';
import { unit } from './colour.js';
export interface Pixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
const checkImage = (image: Pixels) => {
  const { width, height, data } = image;
  check(
    Number.isInteger(width) &&
      Number.isInteger(height) &&
      width > 0 &&
      height > 0 &&
      width <= 32768 &&
      height <= 32768 &&
      data.length === width * height * 4 &&
      data.length <= 36 * 1024 * 1024,
    'INVALID_OPTION',
    'Invalid picture',
  );
};
export const bitmap = (image: Pixels): Bitmap => {
  checkImage(image);
  const { width, height, data } = image;
  const chunks: string[] = [];
  for (let i = 0; i < data.length; i += 16384)
    chunks.push(String.fromCharCode(...data.subarray(i, i + 16384)));
  return { width, height, rgba: btoa(chunks.join('')) };
};
export const pixels = ({ width, height, rgba }: Bitmap): Pixels => {
  const binary = atob(rgba);
  const data = new Uint8ClampedArray(binary.length);
  for (let i = 0; i < binary.length; i++) data[i] = binary.charCodeAt(i);
  return { width, height, data };
};
type PictureOptions = Partial<Omit<Picture, 'pixels' | 'kind'>>;
export const addPicture = (frame: Frame, image: Pixels, options: PictureOptions = {}) => {
  const trace = options.purpose === 'trace';
  const mark: Picture = {
    kind: 'picture',
    at: { x: 0, y: 0 },
    purpose: 'image',
    pixels: bitmap(image),
    width: image.width,
    height: image.height,
    opacity: trace ? 0.36 : 1,
    monochrome: false,
    exclude: trace,
    ...options,
  };
  const layer = makeLayer(mark.purpose, [mark]);
  layer.locked = options.locked ?? trace;
  frame.layers.push(layer);
  return layer;
};
export const importFrames = (doc: DrawingDocument, images: Pixels[]) => {
  check(doc.frames.length + images.length <= 1000, 'INVALID_CHANGE', 'Frame limit exceeded');
  const frames = images.map((image) => {
    const frame: Frame = { layers: [] };
    addPicture(frame, image);
    return frame;
  });
  doc.frames.push(...frames);
};
type Quad = [Coord, Coord, Coord, Coord];
const homography = ([a, b, c, d]: Quad) => {
  const x1 = b.x - c.x,
    x2 = d.x - c.x,
    x3 = a.x - b.x + c.x - d.x;
  const y1 = b.y - c.y,
    y2 = d.y - c.y,
    y3 = a.y - b.y + c.y - d.y;
  const det = x1 * y2 - x2 * y1;
  check(Math.abs(det) > 1e-10, 'INVALID_OPTION', 'Degenerate scan');
  const g = (x3 * y2 - x2 * y3) / det,
    h = (x1 * y3 - x3 * y1) / det;
  return (u: number, v: number) => {
    const z = 1 + g * u + h * v;
    return {
      x: ((b.x * (1 + g) - a.x) * u + (d.x * (1 + h) - a.x) * v + a.x) / z,
      y: ((b.y * (1 + g) - a.y) * u + (d.y * (1 + h) - a.y) * v + a.y) / z,
    };
  };
};
export const scanSketch = (
  image: Pixels,
  corners: Quad,
  options: { monochrome?: boolean; clean?: boolean } = {},
): Pixels => {
  const { width, height, data } = image;
  checkImage(image);
  check(
    corners.every((p) => p.x >= 0 && p.x < width && p.y >= 0 && p.y < height),
    'INVALID_OPTION',
    'Scan outside picture',
  );
  const turns = corners.map((a, i) => {
    const b = corners[(i + 1) % 4],
      c = corners[(i + 2) % 4];
    return (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
  });
  check(
    turns.every((n) => n * turns[0] > 0),
    'INVALID_OPTION',
    'Invalid corner order',
  );
  const map = homography(corners);
  const out = new Uint8ClampedArray(data.length);
  const clean = (v: number) => (options.clean ? 255 * unit((v - 20) / 200) : v);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const p = map(x / Math.max(1, width - 1), y / Math.max(1, height - 1));
      const i = 4 * (Math.round(p.y) * width + Math.round(p.x)),
        j = 4 * (y * width + x);
      const grey = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      for (let k = 0; k < 3; k++) out[j + k] = clean(options.monochrome ? grey : data[i + k]);
      out[j + 3] = data[i + 3];
    }
  return { width, height, data: out };
};
