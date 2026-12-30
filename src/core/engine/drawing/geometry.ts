import type { Coord } from './model.js';

export interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
export const bounds = (points: readonly Coord[], pad = 0): Box => {
  const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const { x, y } of points) {
    box.minX = Math.min(box.minX, x - pad);
    box.maxX = Math.max(box.maxX, x + pad);
    box.minY = Math.min(box.minY, y - pad);
    box.maxY = Math.max(box.maxY, y + pad);
  }
  return box;
};

const distance = (p: Coord, a: Coord, b: Coord) => {
  const x = b.x - a.x,
    y = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1)));
  return Math.hypot(p.x - a.x - t * x, p.y - a.y - t * y);
};
const side = (a: Coord, b: Coord, c: Coord) =>
  (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const crosses = ([a, b]: readonly [Coord, Coord], [c, d]: readonly [Coord, Coord]) => {
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
};
// Test the swept segment, so fast drags can't skip a thin line.
export const touches = (
  s: { points: readonly Coord[]; style: { width: number } },
  [a, b]: readonly [Coord, Coord],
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
export const inLasso = (s: { points: readonly Coord[] }, loop: readonly Coord[]) => {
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
