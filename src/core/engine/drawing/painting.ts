import { check } from '../core/document.js';
import type { BrushPreset, Coord, Fill, Layer, Mark, Paint, Sample, Shape } from './model.js';
import { strokePaths, drawStroke, type StrokeOptions } from './brushes.js';
import { tidyStroke } from './objects.js';
import { outline } from './selection.js';

export const addMarks = (layer: Layer, marks: Mark[]) => {
  check(!layer.locked, 'INVALID_CHANGE', 'Layer is locked');
  for (const mark of marks)
    layer.marks.push(layer.alphaLock ? { ...mark, preserveAlpha: true } : mark);
};
interface PaintOptions extends StrokeOptions {
  brush: BrushPreset;
  tidy?: boolean;
}
export const paint = (layer: Layer, samples: Sample[], options: PaintOptions) => {
  check(samples.length > 0, 'INVALID_OPTION', 'Empty stroke');
  const paths = strokePaths(samples, options.brush, options);
  addMarks(
    layer,
    paths.map((mark) => (options.tidy ? tidyStroke(mark.points, mark.brush) : mark)),
  );
};
export const makeFill = (
  at: Coord,
  paint: Paint,
  options: Partial<Pick<Fill, 'allLayers' | 'tolerance'>> = {},
): Fill => ({
  kind: 'fill',
  at,
  paint,
  tolerance: 0,
  allLayers: false,
  ...options,
});
const square = (shape: Shape) => {
  const [a, b] = shape.points;
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const side = Math.min(Math.abs(dx), Math.abs(dy));
  return {
    ...shape,
    points: [a, { x: a.x + Math.sign(dx) * side, y: a.y + Math.sign(dy) * side }],
  };
};
export const shapeMarks = (
  shape: Shape,
  options: { brush?: BrushPreset; square?: boolean } = {},
): Mark[] => {
  const target = options.square ? square(shape) : shape;
  if (!options.brush) return [target];
  const outlinePoints = outline(target).slice();
  if (['rectangle', 'ellipse', 'polygon'].includes(target.kind))
    outlinePoints.push(outlinePoints[0]);
  const stroke = { ...drawStroke(outlinePoints, options.brush), matrix: target.matrix };
  return target.fill ? [{ ...target, width: 0.01 }, stroke] : [stroke];
};
