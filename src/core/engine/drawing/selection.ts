import { rgb } from './colour.js';
import { bounds, inLasso, touches } from '../core/geometry.js';
import { check } from '../core/document.js';
import type { Coord, Layer, Mark, Matrix, Frame, DrawingDocument } from './model.js';

const identity: Matrix = [1, 0, 0, 1, 0, 0];
export const mapPoint = (p: Coord, [a, b, c, d, x, y]: Matrix = identity) => ({
  x: p.x * a + p.y * c + x,
  y: p.x * b + p.y * d + y,
});
const multiply = ([a, b, c, d, x, y]: Matrix, [e, f, g, h, u, v]: Matrix): Matrix => [
  a * e + c * f,
  b * e + d * f,
  a * g + c * h,
  b * g + d * h,
  a * u + c * v + x,
  b * u + d * v + y,
];
const corners = (p: Coord, w: number, h: number) => [
  p,
  { x: p.x + w, y: p.y },
  { x: p.x + w, y: p.y + h },
  { x: p.x, y: p.y + h },
];
export const outline = (mark: Mark) => {
  if (mark.kind === 'picture') return corners(mark.at, mark.width, mark.height);
  if (mark.kind === 'text') {
    const lines = mark.body.split('\n');
    return corners(
      mark.at,
      mark.size * Math.max(...lines.map((line) => line.length)) * 0.6,
      mark.size * 1.2 * lines.length,
    );
  }
  if (mark.kind === 'fill') return [mark.at];
  if (mark.kind === 'ellipse') {
    const [a, b] = mark.points;
    return Array.from({ length: 64 }, (_, i) => ({
      x: (a.x + b.x + (b.x - a.x) * Math.cos((i * Math.PI) / 32)) / 2,
      y: (a.y + b.y + (b.y - a.y) * Math.sin((i * Math.PI) / 32)) / 2,
    }));
  }
  if (mark.kind === 'rectangle' || mark.kind === 'highlight') {
    const [p, q] = mark.points;
    return corners(p, q.x - p.x, q.y - p.y);
  }
  return mark.points;
};
const inside = (p: Coord, path: Coord[]) => {
  let hit = false;
  let a = path[path.length - 1];
  for (const b of path) {
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x)
      hit = !hit;
    a = b;
  }
  return hit;
};
const colourOf = (m: Mark) => {
  if (m.kind === 'picture') return;
  if (m.kind === 'stroke') return m.brush.colour;
  if (m.kind === 'fill') return m.paint;
  return 'fill' in m && m.fill ? m.fill : m.colour;
};
const similar = (m: Mark, colour: string, tolerance = 0) => {
  const source = colourOf(m);
  if (typeof source !== 'string') return false;
  const target = rgb(colour);
  return rgb(source).every((v, i) => Math.abs(v - target[i]) <= 255 * tolerance);
};
const hit = (m: Mark, loop: Coord[]) => {
  if (loop.length < 3) return false;
  const points = outline(m).map((p) => mapPoint(p, m.matrix));
  if (inLasso({ points }, loop)) return true;
  return m.kind !== 'stroke' && m.kind !== 'line' && loop.some((p) => inside(p, points));
};
export const maskSelection = (layer: Layer, path: Coord[]) => {
  check(!layer.locked && path.length >= 3, 'INVALID_CHANGE', 'Invalid layer mask');
  layer.mask = structuredClone(path);
};
const eraseHit = (m: Mark, path: Coord[], radius: number) => {
  if (m.kind !== 'stroke' || m.locked || m.hidden || m.brush.tip === 'erase') return false;
  const [a, b, c, d] = m.matrix ?? identity;
  const width = m.brush.width * Math.max(Math.hypot(a, b), Math.hypot(c, d));
  const points = m.points.map((p) => mapPoint(p, m.matrix));
  return path.some((p, i) => touches({ points, style: { width } }, [path[i - 1] ?? p, p], radius));
};
export const eraseStrokes = (layer: Layer, path: Coord[], radius: number) => {
  check(!layer.locked && path.length && radius >= 0, 'INVALID_CHANGE', 'Cannot erase');
  const ids = layer.marks.flatMap((m, i) => (eraseHit(m, path, radius) ? [i] : []));
  return editSelection(layer, ids, 'delete');
};
interface Selection {
  colour?: string;
  tolerance?: number;
  lasso?: Coord[];
  mode?: 'add' | 'subtract' | 'invert';
  existing?: number[];
}
export const select = (layer: Layer, query: Selection = {}) => {
  const result = new Set(query.existing);
  layer.marks.forEach((m, i) => {
    if (m.hidden) return;
    if (query.mode === 'invert') {
      if (result.has(i)) result.delete(i);
      else result.add(i);
      return;
    }
    if (query.colour && !similar(m, query.colour, query.tolerance)) return;
    if (query.lasso && !hit(m, query.lasso)) return;
    if (query.mode === 'subtract') result.delete(i);
    else result.add(i);
  });
  return [...result];
};
export interface Transform {
  dx?: number;
  dy?: number;
  angle?: number;
  sx?: number;
  sy?: number;
  origin?: Coord;
  matrix?: Matrix;
}
const toMatrix = ({
  dx = 0,
  dy = 0,
  angle = 0,
  sx = 1,
  sy = 1,
  origin = { x: 0, y: 0 },
  matrix,
}: Transform): Matrix => {
  if (matrix) return matrix;
  const t = (angle * Math.PI) / 180;
  const c = Math.cos(t),
    s = Math.sin(t);
  return multiply(
    [c * sx, s * sx, -s * sy, c * sy, origin.x + dx, origin.y + dy],
    [1, 0, 0, 1, -origin.x, -origin.y],
  );
};
const editable = (layer: Layer, ids: number[]) => {
  check(
    !layer.locked &&
      ids.every(
        (i) => Number.isInteger(i) && i >= 0 && i < layer.marks.length && !layer.marks[i].locked,
      ),
    'INVALID_CHANGE',
    'Unknown or locked object',
  );
  return new Set(ids);
};
export const transform = (layer: Layer, ids: number[], options: Transform) => {
  const chosen = editable(layer, ids),
    matrix = toMatrix(options);
  layer.marks = layer.marks.map((m, i) =>
    chosen.has(i) ? { ...m, matrix: multiply(matrix, m.matrix ?? identity) } : m,
  );
};
export const editSelection = (layer: Layer, ids: number[], op: 'duplicate' | 'delete' | 'cut') => {
  const chosen = editable(layer, ids);
  const copy = structuredClone(layer.marks.filter((_, i) => chosen.has(i)));
  if (op === 'duplicate') layer.marks.push(...copy);
  else layer.marks = layer.marks.filter((_, i) => !chosen.has(i));
  return copy;
};
export const cropToSelection = (doc: DrawingDocument, layer: Layer, ids: number[]) => {
  check(
    ids.every((i) => layer.marks[i]),
    'INVALID_CHANGE',
    'Unknown crop target',
  );
  const selected = ids.map((i) => layer.marks[i]);
  const points = selected.flatMap((m) => outline(m).map((p) => mapPoint(p, m.matrix)));
  check(points.length > 0, 'INVALID_CHANGE', 'Empty crop');
  const box = bounds(points, 0);
  doc.width = Math.max(1, Math.ceil(box.maxX - box.minX));
  doc.height = Math.max(1, Math.ceil(box.maxY - box.minY));
  doc.infinite = false;
  for (const f of doc.frames)
    for (const l of f.layers) {
      l.marks = l.marks.map((m) => ({
        ...m,
        matrix: multiply([1, 0, 0, 1, -box.minX, -box.minY], m.matrix ?? identity),
      }));
      l.mask = l.mask?.map((p) => ({ x: p.x - box.minX, y: p.y - box.minY }));
    }
};
export const saveElement = (frame: Frame, indices: number[]) =>
  structuredClone(frame.layers.filter((_, i) => indices.includes(i)));
export const placeElement = (frame: Frame, element: Layer[], options: Transform = {}) => {
  const layers = structuredClone(element);
  for (const l of layers) {
    l.marks = l.marks.map((m) => ({
      ...m,
      matrix: multiply(toMatrix(options), m.matrix ?? identity),
    }));
    l.mask = l.mask?.map((p) => mapPoint(p, toMatrix(options)));
  }
  frame.layers.push(...layers);
};
export const updateGroup = (
  frame: Frame,
  group: string,
  fields: Partial<Pick<Layer, 'visible' | 'locked' | 'opacity' | 'group'>>,
) => {
  frame.layers = frame.layers.map((l) => (l.group === group ? { ...l, ...fields } : l));
};
