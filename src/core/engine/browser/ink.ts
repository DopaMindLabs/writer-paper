import { getStroke } from 'perfect-freehand';
import type { Stroke, Guide } from '../core/index.js';
import type { Box } from '../core/geometry.js';

interface Layer {
  d: string;
  alpha: number;
  path?: Path2D;
}
const outlines = new WeakMap<Stroke, Layer[]>();
const circle = (x: number, y: number, r: number) =>
  `M${String(x - r)} ${String(y)}a${String(r)} ${String(r)} 0 1 0 ${String(2 * r)} 0a${String(r)} ${String(r)} 0 1 0 ${String(-2 * r)} 0Z`;

const shape = (s: Stroke) => {
  const {
    points,
    style: { width },
    brush,
  } = s;
  const p = points[0];
  if (points.every((q) => q.x === p.x && q.y === p.y)) {
    const scale = brush === 'highlighter' ? 1 : 0.6 + 0.8 * (p.pressure ?? 0.5);
    return circle(p.x, p.y, (width * scale) / 2);
  }
  const poly = getStroke(
    points.map((q) => [q.x, q.y, q.pressure ?? 0.5]),
    {
      size: width,
      streamline: 0.2,
      smoothing: 0.52,
      thinning: brush === 'highlighter' ? 0 : 0.4,
      simulatePressure: false,
      last: true,
    },
  );
  return 'M' + poly.map(([x, y]) => [x, y].join(' ')).join('L') + 'Z';
};

// Repeatable graphite flecks in page space. Moving a stroke preserves its grain.
const grain = (s: Stroke) => {
  let seed = 23;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let prev = s.points[0],
    d = '';
  const w = s.style.width;
  for (const p of s.points) {
    const n = Math.min(48, Math.ceil((Math.hypot(p.x - prev.x, p.y - prev.y) / w) * 6));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      d += circle(
        (p.x - prev.x) * t + prev.x + (rand() - 0.5) * w,
        (p.y - prev.y) * t + prev.y + (rand() - 0.5) * w,
        (0.04 + 0.1 * rand()) * w,
      );
    }
    prev = p;
  }
  return d;
};
export const layers = (s: Stroke): Layer[] => {
  const cached = outlines.get(s);
  if (cached) return cached;
  const list: Layer[] = [{ d: shape(s), alpha: s.brush === 'pencil' ? 0.53 : 1 }];
  if (s.brush === 'pencil' && s.points.length > 1) list.push({ d: grain(s), alpha: 0.64 });
  outlines.set(s, list);
  return list;
};

export const paint = (
  ctx: CanvasRenderingContext2D,
  s: Stroke,
  { dark, colors }: { dark: boolean; colors?: Readonly<Record<string, string>> } = { dark: false },
) => {
  ctx.fillStyle =
    colors?.[s.style.color] ??
    (dark && s.style.color.toLowerCase() === '#252820'
      ? '#f7f6ed'
      : dark && s.style.color.toLowerCase() === '#484943'
        ? '#e4e6d9'
        : s.style.color);
  for (const layer of layers(s)) {
    ctx.globalAlpha = s.style.opacity * layer.alpha;
    ctx.fill((layer.path ??= new Path2D(layer.d)));
  }
  ctx.globalAlpha = 1;
};

export const guideStep = (mode: Guide, scale: number) => {
  const base = mode === 'grid' ? 24 : 32;
  return base * 2 ** Math.max(0, Math.ceil(Math.log2(10 / (base * scale))));
};

// At an extreme viewport, adding a grid step may no longer change a float.
// Skip imperceptible guides instead of blocking the rendering thread.
const lines = function* (min: number, max: number, step: number) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(step)) return;
  let x = Math.ceil(min / step) * step;
  while (x < max && x + step > x) {
    yield x;
    x += step;
  }
};

export const guides = (
  ctx: CanvasRenderingContext2D,
  area: Box,
  { scale, mode, color }: { scale: number; mode: Guide; color: string },
) => {
  if (mode === 'off') return;
  const step = guideStep(mode, scale);
  ctx.beginPath();
  if (mode === 'grid') {
    for (const x of lines(area.minX, area.maxX, step)) {
      ctx.moveTo(x, area.minY);
      ctx.lineTo(x, area.maxY);
    }
  }
  for (const y of lines(area.minY, area.maxY, step)) {
    ctx.moveTo(area.minX, y);
    ctx.lineTo(area.maxX, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.85 / scale;
  ctx.stroke();
};
