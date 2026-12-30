import type { BrushPreset, Coord, Sample } from './model.js';
import { distance } from './precision.js';
import { between } from './smoothPath.js';

const maxDabs = 20000;

export interface Dab {
  point: Sample;
  previous: Coord;
  heading: number;
}

export const randomSource = (seed: number) => {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
};

export const atPressure = (curve: readonly number[], pressure = 0.5) => {
  const x = pressure * (curve.length - 1);
  const i = Math.floor(x);
  return curve[i] + (curve[Math.ceil(x)] - curve[i]) * (x - i);
};

/** Spaces the brush tip evenly along the path. */
export const placeDabs = (path: readonly Sample[], { width, spacing }: BrushPreset): Dab[] => {
  let length = 0;
  for (let i = 1; i < path.length; i++) length += distance(path[i - 1], path[i]);
  const step = Math.max(0.5, width * spacing, length / maxDabs);
  const dabs: Dab[] = [{ point: path[0], previous: path[0], heading: 0 }];
  let next = step;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const segment = distance(a, b);
    const heading = Math.atan2(b.y - a.y, b.x - a.x);
    if (i === 1) dabs[0].heading = heading;
    for (; next <= segment; next += step)
      dabs.push({
        point: between(a, b, next / segment),
        previous: dabs[dabs.length - 1].point,
        heading,
      });
    next -= segment;
  }
  return dabs;
};
