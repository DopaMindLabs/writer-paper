import { check } from '../core/document.js';
import { paletteSchema, type Palette } from './model.js';
export const palettes: Palette[] = [
  {
    name: 'Okabe–Ito',
    collection: 'Colour-blind safe',
    colours: [
      '#000000',
      '#e69f00',
      '#56b4e9',
      '#009e73',
      '#f0e442',
      '#0072b2',
      '#d55e00',
      '#cc79a7',
    ],
  },
  {
    name: 'Cell stains',
    collection: 'Charts and figures',
    colours: [
      '#a85c44',
      '#566a8c',
      '#5f7347',
      '#855074',
      '#c98a3c',
      '#161616',
      '#6d6d6d',
      '#e8e2d6',
    ],
  },
  {
    name: 'Dusk',
    collection: 'Landscape',
    colours: ['#a9b6c6', '#7f93ab', '#5b7088', '#3f5364', '#27363f'],
  },
  {
    name: 'Thesis figures',
    collection: 'Charts and figures',
    colours: ['#1f3a5f', '#4f7cac', '#9fc0de', '#e0a458', '#b5533c', '#3b3b3b'],
  },
];
export const importPalette = (json: string): Palette => paletteSchema.parse(JSON.parse(json));
export type RGB = [number, number, number];
export const unit = (n: number) => Math.max(0, Math.min(1, n));
export const hex = (rgb: RGB) =>
  '#' +
  rgb
    .map((v) =>
      Math.round(unit(v / 255) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export const rgb = (value: string): RGB => {
  check(/^#[\da-f]{6}$/i.test(value), 'INVALID_OPTION', 'Expected six digit colour');
  const n = parseInt(value.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
export const cylindrical = (value: RGB, model: 'hsl' | 'hsv' = 'hsl'): RGB => {
  const [r, g, b] = value.map((v) => v / 255);
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    delta = max - min;
  const light = (max + min) / 2;
  if (!delta) return [0, 0, max];
  const hue = max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return [
    (hue * 60 + 360) % 360,
    model === 'hsl' ? delta / (1 - Math.abs(2 * light - 1)) : delta / max,
    model === 'hsl' ? light : max,
  ];
};
export const fromCylindrical = ([h, s, v]: RGB, model: 'hsl' | 'hsv' = 'hsl'): RGB => {
  const chroma = model === 'hsl' ? (1 - Math.abs(2 * v - 1)) * s : v * s;
  const hue = (((h % 360) + 360) % 360) / 60;
  const base = model === 'hsl' ? v - chroma / 2 : v - chroma;
  const channel = (k: number) =>
    255 * unit(base + chroma * unit(Math.abs(((hue + k) % 6) - 3) - 1));
  return [channel(0), channel(4), channel(2)];
};
const offsets = {
  opposite: [0, 180],
  split: [0, 150, 210],
  near: [0, 30, -30],
  three: [0, 120, 240],
  four: [0, 90, 180, 270],
};
export const harmony = (colour: string, kind: keyof typeof offsets) => {
  const [h, s, l] = cylindrical(rgb(colour));
  return offsets[kind].map((angle) => hex(fromCylindrical([h + angle, s, l])));
};
export const paletteFromPixels = (pixels: Uint8ClampedArray, count = 6) => {
  check(
    Number.isInteger(count) && count > 0 && count <= 256,
    'INVALID_OPTION',
    'Invalid palette length',
  );
  const bins = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const bin = bins.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    bin.n++;
    bin.r += r;
    bin.g += g;
    bin.b += b;
    bins.set(key, bin);
  }
  return [...bins.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((c) => hex([c.r / c.n, c.g / c.n, c.b / c.n]));
};
