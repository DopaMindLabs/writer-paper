import type Konva from 'konva';
import type { Coord } from './model.js';
import { distance } from './precision.js';

export interface NibPoint extends Coord {
  radius: number;
}
type Quad = readonly [Coord, Coord, Coord, Coord];

// Every part winds the same way, so overlapping parts fill as one area.
const addQuad = (ctx: Konva.Context, [a, b, c, d]: Quad) => {
  const area = (c.x - a.x) * (d.y - b.y) - (c.y - a.y) * (d.x - b.x);
  const [first, ...rest] = area < 0 ? [a, d, c, b] : [a, b, c, d];
  ctx.moveTo(first.x, first.y);
  for (const p of rest) ctx.lineTo(p.x, p.y);
  ctx.closePath();
};

const square = ({ x, y, radius: r }: NibPoint): Quad => [
  { x: x - r, y: y - r },
  { x: x + r, y: y - r },
  { x: x + r, y: y + r },
  { x: x - r, y: y + r },
];

const joinSquares = (ctx: Konva.Context, a: NibPoint, b: NibPoint) => {
  const from = square(a),
    to = square(b);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    addQuad(ctx, [from[i], from[j], to[j], to[i]]);
  }
};

const joinCircles = (ctx: Konva.Context, a: NibPoint, b: NibPoint) => {
  const gap = distance(a, b);
  if (gap <= Math.abs(a.radius - b.radius)) return;
  const heading = Math.atan2(b.y - a.y, b.x - a.x);
  const spread = Math.acos((a.radius - b.radius) / gap);
  const edge = ({ x, y, radius }: NibPoint, angle: number) => ({
    x: x + radius * Math.cos(angle),
    y: y + radius * Math.sin(angle),
  });
  addQuad(ctx, [
    edge(a, heading + spread),
    edge(b, heading + spread),
    edge(b, heading - spread),
    edge(a, heading - spread),
  ]);
};

/** Traces the area that a round or square nib covers as it moves along the path. */
export const sweepNib = (
  ctx: Konva.Context,
  path: readonly NibPoint[],
  tip: 'round' | 'square',
) => {
  ctx.beginPath();
  path.forEach((point, i) => {
    const { x, y, radius } = point;
    if (tip === 'square') addQuad(ctx, square(point));
    else {
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.closePath();
    }
    if (i > 0) (tip === 'square' ? joinSquares : joinCircles)(ctx, path[i - 1], point);
  });
};
