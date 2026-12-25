import { check } from '../core/document.js';
import type { Coord, Sample, Paper } from './model.js';
export interface Ruler {
  kind: 'line' | 'curve' | 'french' | 'ellipse' | 'perspective' | 'fisheye';
  points: readonly Coord[];
}
export interface Symmetry {
  mode: 'horizontal' | 'vertical' | 'both' | 'mirror' | 'radial';
  centre: Coord;
  angle?: number;
  sectors?: number;
  stopAtLine?: boolean;
}
export const distance = (a: Coord, b: Coord) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = (a: Coord, b: Coord, t: number) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});
const line = (p: Coord, a: Coord, b: Coord) => {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  return mix(a, b, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1));
};
const ellipse = (p: Coord, a: Coord, b: Coord) => {
  const rx = Math.abs(a.x - b.x) || 1,
    ry = Math.abs(a.y - b.y) || 1;
  const theta = Math.atan2((p.y - a.y) / ry, (p.x - a.x) / rx);
  return { x: a.x + rx * Math.cos(theta), y: a.y + ry * Math.sin(theta) };
};
const nearest = (p: Coord, path: Coord[]) =>
  path.reduce((a, b) => (distance(a, p) <= distance(b, p) ? a : b));
export const curvePoints = (controls: readonly Coord[]) => {
  check(
    controls.length >= 2 && controls.length <= 4,
    'INVALID_OPTION',
    'Expected two to four controls',
  );
  return Array.from({ length: 129 }, (_, index) => {
    let level = controls;
    for (let i = 1; i < controls.length; i++)
      level = level.slice(1).map((b, j) => mix(level[j], b, index / 128));
    return level[0];
  });
};
export const project = (p: Coord, ruler: Ruler, anchor?: Coord): Coord => {
  const [a, b] = ruler.points;
  const min = ruler.kind === 'perspective' && anchor ? 1 : 2;
  check(
    ruler.points.length >= min && ruler.points.length <= 4,
    'INVALID_OPTION',
    'Incomplete ruler',
  );
  if (ruler.kind === 'line') return line(p, a, b);
  if (ruler.kind === 'ellipse') return ellipse(p, a, b);
  if (ruler.kind === 'perspective') {
    const origin = anchor ?? a;
    const targets = anchor ? ruler.points : ruler.points.slice(1);
    return nearest(
      p,
      targets.map((v) => line(p, origin, v)),
    );
  }
  if (ruler.kind === 'fisheye' && anchor) {
    const bend = mix(anchor, b, 0.5);
    return nearest(p, curvePoints([anchor, mix(bend, a, 0.5), b]));
  }
  return nearest(p, curvePoints(ruler.points));
};
export const snapToPaper = (p: Coord, paper: Paper) => {
  if (!paper.snap || paper.style === 'blank') return p;
  const snap = (n: number) => Math.round(n / paper.spacing) * paper.spacing;
  return { x: paper.style === 'ruled' ? p.x : snap(p.x), y: snap(p.y) };
};
const radians = (deg: number) => (deg * Math.PI) / 180;
const rotate = (p: Sample, centre: Coord, a: number) => {
  const x = p.x - centre.x,
    y = p.y - centre.y;
  return {
    ...p,
    x: centre.x + x * Math.cos(a) - y * Math.sin(a),
    y: centre.y + x * Math.sin(a) + y * Math.cos(a),
  };
};
export const symmetries = (path: readonly Sample[], s: Symmetry) => {
  const c = s.centre;
  const angle = radians(s.mode === 'vertical' ? 90 : (s.angle ?? 0));
  const side = (p: Coord) => (p.y - c.y) * Math.cos(angle) - (p.x - c.x) * Math.sin(angle);
  const index = s.stopAtLine ? path.findIndex((p) => side(p) * side(path[0]) < 0) : -1;
  const points = path.slice(0, index < 0 ? path.length : index);
  if (s.mode === 'radial') {
    const n = s.sectors ?? 6;
    check(
      Number.isInteger(n) && n >= 2 && n <= 64,
      'INVALID_OPTION',
      'Invalid radial sector count',
    );
    return Array.from({ length: n }, (_, i) =>
      points.map((p) => rotate(p, c, (2 * Math.PI * i) / n)),
    );
  }
  const mirror = points.map((p) => rotate({ ...p, y: 2 * c.y - p.y }, c, angle * 2));
  return s.mode === 'both'
    ? [
        points,
        mirror,
        points.map((p) => rotate(p, c, Math.PI)),
        mirror.map((p) => rotate(p, c, Math.PI)),
      ]
    : [points, mirror];
};
export const perspectiveGrid = (centres: Coord[], radius: number, density = 12) => {
  check(
    centres.length >= 1 &&
      centres.length <= 3 &&
      Number.isInteger(density) &&
      density >= 2 &&
      density <= 128,
    'INVALID_OPTION',
    'Invalid grid',
  );
  return centres.flatMap((c) =>
    Array.from({ length: density }, (_, i) => {
      const axis = { x: c.x + radius, y: c.y };
      return [
        rotate(axis, c, (Math.PI * i) / density),
        rotate(axis, c, Math.PI * (1 + i / density)),
      ];
    }),
  );
};
