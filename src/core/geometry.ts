import type { Point, Stroke } from './types.js';
export interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
export const emptyBox = (): Box => ({
  minX: Infinity,
  minY: Infinity,
  maxX: -Infinity,
  maxY: -Infinity,
});

export const extend = (a: Box, b: Box) => {
  a.minX = Math.min(a.minX, b.minX);
  a.minY = Math.min(a.minY, b.minY);
  a.maxX = Math.max(a.maxX, b.maxX);
  a.maxY = Math.max(a.maxY, b.maxY);
  return a;
};
export const bounds = (points: readonly Point[], pad = 0): Box => {
  const r = emptyBox();
  for (const { x, y } of points) {
    r.minX = Math.min(r.minX, x - pad);
    r.maxX = Math.max(r.maxX, x + pad);
    r.minY = Math.min(r.minY, y - pad);
    r.maxY = Math.max(r.maxY, y + pad);
  }
  return r;
};
export const extent = (strokes: readonly Stroke[]) => {
  const r = emptyBox();
  for (const s of strokes) extend(r, bounds(s.points, s.style.width));
  return r;
};
export const translate = (s: Stroke, dx: number, dy: number): Stroke => ({
  ...s,
  points: s.points.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })),
});

const distance = (p: Point, a: Point, b: Point) => {
  const x = b.x - a.x,
    y = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1)));
  return Math.hypot(p.x - a.x - t * x, p.y - a.y - t * y);
};
const side = (a: Point, b: Point, c: Point) =>
  (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const crosses = ([a, b]: readonly [Point, Point], [c, d]: readonly [Point, Point]) => {
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
};
// Test the swept segment, so fast drags can't skip a thin line.
export const touches = (
  s: { points: readonly Point[]; style: { width: number } },
  [a, b]: readonly [Point, Point],
  radius: number,
) => {
  const r = radius + s.style.width / 2;
  let u = s.points[0];
  for (const v of s.points) {
    if (
      crosses([u, v], [a, b]) ||
      distance(v, a, b) <= r ||
      distance(a, u, v) <= r ||
      distance(b, u, v) <= r
    )
      return true;
    u = v;
  }
  return false;
};
export const inLasso = (s: Pick<Stroke, 'points'>, loop: readonly Point[]) => {
  if (loop.length < 3) return false;
  const p = s.points[0];
  let inside = false,
    a = loop[loop.length - 1];
  for (const b of loop) {
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x)
      inside = !inside;
    let u = p;
    for (const v of s.points) {
      if (crosses([a, b], [u, v]) || distance(v, a, b) < 1e-8 || distance(a, u, v) < 1e-8)
        return true;
      u = v;
    }
    a = b;
  }
  return inside;
};
