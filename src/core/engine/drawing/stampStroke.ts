import { context, createCanvas, inPixels, type Context } from './canvas.js';
import { brushTips } from './brushTip.js';
import { applyTexture } from './brushTexture.js';
import { atPressure, placeDabs, randomSource, type Dab } from './dabs.js';
import { bounds } from './geometry.js';
import type { BrushPreset, Sample, StrokeMark } from './model.js';
import { unit } from './colour.js';
import { smoothPath } from './smoothPath.js';

const scaleOf = (ctx: Context) => {
  const { a, b, c, d } = ctx.getTransform();
  return Math.max(Math.hypot(a, b), Math.hypot(c, d));
};

const inkArea = (ctx: Context, path: readonly Sample[], margin: number) => {
  const { width, height } = ctx.canvas;
  const box = bounds(
    path.map((p) => inPixels(ctx, p)),
    margin,
  );
  const x = Math.max(0, Math.floor(box.minX)),
    y = Math.max(0, Math.floor(box.minY));
  return {
    x,
    y,
    width: Math.min(width, Math.ceil(box.maxX)) - x,
    height: Math.min(height, Math.ceil(box.maxY)) - y,
  };
};

const placeTip = (ctx: Context, brush: BrushPreset, { dab, random }: { dab: Dab; random: () => number }) => {
  const { x, y, pressure, tiltX = 0, tiltY = 0, twist = 0 } = dab.point;
  const { variation, flow } = brush;
  const jitter = (amount: number) => 1 + amount * (random() * 2 - 1);
  const offset = () => brush.width * variation.position * (random() - 0.5);
  const radius =
    (brush.width / 2) * atPressure(brush.pressure.size, pressure) * jitter(variation.size);
  const tilt = brush.tilt ? Math.hypot(tiltX, tiltY) / 90 : 0;
  const angle = brush.angle + (brush.twist ? twist : 0) + 360 * variation.angle * (random() - 0.5);
  ctx.translate(x + offset(), y + offset());
  ctx.rotate((angle * Math.PI) / 180 + (brush.follow ? dab.heading : 0));
  ctx.scale(radius * (1 + tilt), radius * brush.roundness);
  ctx.globalAlpha = unit(
    flow *
      atPressure(brush.pressure.opacity, pressure) *
      atPressure(brush.pressure.flow, pressure) *
      jitter(variation.opacity),
  );
};

/** Paints a soft, textured or varied brush by repeating its tip along the path. */
export const stampStroke = (ctx: Context, { brush, points, seed }: StrokeMark) => {
  const scale = scaleOf(ctx);
  const path = smoothPath(points);
  const area = inkArea(ctx, path, 2 * brush.width * scale);
  if (area.width <= 0 || area.height <= 0) return;
  const random = randomSource(seed);
  const tips = brushTips(brush, scale, random);
  const ink = context(createCanvas(area.width, area.height));
  const { a, b, c, d, e, f } = ctx.getTransform();
  ink.setTransform(a, b, c, d, e - area.x, f - area.y);
  if (brush.tip === 'glow') ink.globalCompositeOperation = 'lighter';
  for (const dab of placeDabs(path, brush)) {
    ink.save();
    placeTip(ink, brush, { dab, random });
    ink.drawImage(tips[Math.floor(random() * tips.length)], -1, -1, 2, 2);
    ink.restore();
  }
  applyTexture(ink, brush);
  ctx.resetTransform();
  ctx.drawImage(ink.canvas, area.x, area.y);
};

/** Drags the pixels under each dab to the next one. */
export const smudgeStroke = (ctx: Context, { brush, points, seed }: StrokeMark) => {
  const scale = scaleOf(ctx);
  const size = Math.max(1, Math.ceil(brush.width * scale));
  const [tip] = brushTips({ ...brush, hardness: 0 }, scale, randomSource(seed));
  const patch = context(createCanvas(size, size));
  const opacity = ctx.globalAlpha;
  const dabs = placeDabs(smoothPath(points), brush).map(({ point, previous }) => ({
    from: inPixels(ctx, previous),
    to: inPixels(ctx, point),
    pressure: point.pressure,
  }));
  ctx.resetTransform();
  for (const { from, to, pressure } of dabs) {
    patch.globalCompositeOperation = 'copy';
    patch.drawImage(ctx.canvas, size / 2 - from.x, size / 2 - from.y);
    patch.globalCompositeOperation = 'destination-in';
    patch.drawImage(tip, 0, 0, size, size);
    ctx.globalAlpha = opacity * brush.flow * atPressure(brush.pressure.flow, pressure);
    ctx.drawImage(patch.canvas, to.x - size / 2, to.y - size / 2);
  }
};
