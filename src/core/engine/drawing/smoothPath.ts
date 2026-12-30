import type Konva from 'konva';
import type { Sample } from './model.js';
import { distance } from './precision.js';

const cornerCosine = Math.cos((50 * Math.PI) / 180);
const cornerLength = 8;

export const between = (a: Sample, b: Sample, t: number): Sample => ({
  ...b,
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  pressure: (a.pressure ?? 0.5) * (1 - t) + (b.pressure ?? 0.5) * t,
});

// Closely spaced samples zigzag from rounding, so only long segments make a corner.
const isCorner = (a: Sample, b: Sample, c: Sample) => {
  const before = distance(a, b),
    after = distance(b, c);
  if (Math.min(before, after) < cornerLength) return false;
  const dot = (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y);
  return dot < cornerCosine * before * after;
};

// A constant-width pen can draw the curves directly. Variable nibs need samples.
export function tracePath(ctx: Konva.Context, points: readonly Sample[]) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1], p = points[i], next = points[i + 1];
    if (isCorner(prev, p, next)) ctx.lineTo(p.x, p.y);
    else {
      ctx.lineTo((prev.x + p.x) / 2, (prev.y + p.y) / 2);
      ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) / 2, (p.y + next.y) / 2);
    }
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
}

export const smoothPath = (points: readonly Sample[]): readonly Sample[] => {
  if (points.length < 3) return points;
  const path = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const control = points[i];
    if (isCorner(points[i - 1], control, points[i + 1])) {
      path.push(control);
      continue;
    }
    const start = between(points[i - 1], control, 0.5),
      end = between(control, points[i + 1], 0.5);
    const steps = Math.min(16, Math.ceil(distance(start, end) / 3) + 1);
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      path.push(between(between(start, control, t), between(control, end, t), t));
    }
  }
  path.push(points[points.length - 1]);
  return path;
};
