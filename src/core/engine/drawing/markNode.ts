import Konva from 'konva';
import { context, fromBitmap, type Context } from './canvas.js';
import { atPressure } from './dabs.js';
import { adjustImage } from './effects.js';
import { floodFill } from './floodFill.js';
import type { BrushPreset, Mark, Paint, Picture, Shape, StrokeMark, TextMark } from './model.js';
import { distance } from './precision.js';
import { smoothPath } from './smoothPath.js';
import { smudgeStroke, stampStroke } from './stampStroke.js';
import { sweepNib } from './sweepNib.js';

const nativeContext = (ctx: Konva.Context): Context => context(ctx.canvas._canvas);

const fillAttributes = (paint?: Paint) => {
  if (paint === undefined || typeof paint === 'string') return { fill: paint };
  const [start, end] = paint.points;
  const stops = paint.colours.flatMap((colour, i) => [i / (paint.colours.length - 1), colour]);
  return paint.kind === 'linear'
    ? {
        fillPriority: 'linear-gradient',
        fillLinearGradientStartPoint: start,
        fillLinearGradientEndPoint: end,
        fillLinearGradientColorStops: stops,
      }
    : {
        fillPriority: 'radial-gradient',
        fillRadialGradientStartPoint: start,
        fillRadialGradientEndPoint: start,
        fillRadialGradientEndRadius: distance(start, end),
        fillRadialGradientColorStops: stops,
      };
};

const traceEnds = (ctx: Konva.Context, { kind, points, width }: Shape) => {
  const [a, b] = points;
  if (kind === 'arrow') {
    const heading = Math.atan2(b.y - a.y, b.x - a.x);
    const length = Math.min(distance(a, b) / 2, width * 5);
    for (const angle of [heading + 0.5, heading - 0.5]) {
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - length * Math.cos(angle), b.y - length * Math.sin(angle));
    }
  }
  if (kind === 'scale')
    for (const { x, y } of points) {
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x, y + 4);
    }
};

const traceShape = (ctx: Konva.Context, shape: Shape) => {
  const [a, b] = shape.points;
  const x = (a.x + b.x) / 2,
    y = (a.y + b.y) / 2;
  ctx.beginPath();
  if (shape.kind === 'ellipse')
    ctx.ellipse(x, y, Math.abs(a.x - b.x) / 2, Math.abs(a.y - b.y) / 2, 0, 0, Math.PI * 2);
  else if (shape.kind === 'rectangle' || shape.kind === 'highlight')
    ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y);
  else {
    for (const p of shape.points) ctx.lineTo(p.x, p.y);
    if (shape.kind === 'polygon') ctx.closePath();
    traceEnds(ctx, shape);
  }
};

const shapeNode = (shape: Shape) =>
  new Konva.Shape({
    ...fillAttributes(shape.fill),
    stroke: shape.colour,
    strokeWidth: shape.width,
    opacity: shape.opacity,
    sceneFunc: (ctx, node) => {
      traceShape(ctx, shape);
      ctx.fillStrokeShape(node);
    },
  });

const textNode = ({ at, body, font, size, colour, bold, italic, underline }: TextMark) =>
  new Konva.Text({
    ...at,
    text: body,
    fontFamily: font,
    fontSize: size,
    fontStyle: [italic && 'italic', bold && 'bold'].filter(Boolean).join(' ') || 'normal',
    textDecoration: underline ? 'underline' : '',
    lineHeight: 1.2,
    wrap: 'none',
    fill: colour,
  });

const pictureNode = ({ at, pixels, width, height, opacity, monochrome }: Picture) => {
  const image = fromBitmap(pixels);
  if (monochrome) adjustImage(context(image), { greyscale: true });
  return new Konva.Image({ ...at, image, width, height, opacity });
};

const isSolid = (brush: BrushPreset) =>
  (brush.tip === 'round' || brush.tip === 'flat' || brush.tip === 'erase') &&
  brush.texture === 'none' &&
  brush.hardness === 1 &&
  !brush.follow &&
  !brush.twist &&
  !brush.tilt &&
  [brush.flow, ...brush.pressure.opacity, ...brush.pressure.flow].every((v) => v === 1) &&
  Object.values(brush.variation).every((v) => v === 0);

const traceStroke = (ctx: Konva.Context, { brush, points }: StrokeMark) => {
  const { angle, roundness, width, pressure } = brush;
  const turn = (angle * Math.PI) / 180;
  const cos = Math.cos(turn),
    sin = Math.sin(turn);
  // Turned and stretched this way, an oval nib is a circle.
  const path = smoothPath(points).map((p) => ({
    x: p.x * cos + p.y * sin,
    y: (p.y * cos - p.x * sin) / roundness,
    radius: (width / 2) * atPressure(pressure.size, p.pressure),
  }));
  ctx.rotate(turn);
  ctx.scale(1, roundness);
  sweepNib(ctx, path, brush.tip === 'flat' ? 'square' : 'round');
};

const strokeBlend = (tip: BrushPreset['tip']) => {
  if (tip === 'erase') return 'destination-out';
  return tip === 'glow' ? 'lighter' : 'source-over';
};

const strokeNode = (stroke: StrokeMark) => {
  const { brush } = stroke;
  const solid = isSolid(brush);
  return new Konva.Shape({
    fill: solid ? brush.colour : undefined,
    opacity: brush.opacity,
    globalCompositeOperation: strokeBlend(brush.tip),
    sceneFunc: (ctx, node) => {
      if (solid) {
        traceStroke(ctx, stroke);
        ctx.fillShape(node);
      } else (brush.tip === 'smudge' ? smudgeStroke : stampStroke)(nativeContext(ctx), stroke);
    },
  });
};

const createNode = (mark: Mark, backdrop: HTMLCanvasElement) => {
  switch (mark.kind) {
    case 'stroke':
      return strokeNode(mark);
    case 'text':
      return textNode(mark);
    case 'picture':
      return pictureNode(mark);
    case 'fill':
      return new Konva.Shape({
        sceneFunc: (ctx) => {
          floodFill(nativeContext(ctx), mark, backdrop);
        },
      });
    default:
      return shapeNode(mark);
  }
};

/** Builds the Konva node for a mark. Fills can sample the layers below through the backdrop. */
export const markNode = (mark: Mark, backdrop: HTMLCanvasElement) => {
  const node = createNode(mark, backdrop);
  if (mark.preserveAlpha) {
    node.globalCompositeOperation('source-atop');
    if (mark.kind === 'stroke' && mark.brush.tip === 'erase') node.visible(false);
  }
  const group = new Konva.Group({ listening: false });
  if (mark.matrix) group.setAttrs(new Konva.Transform([...mark.matrix]).decompose());
  return group.add(node);
};
