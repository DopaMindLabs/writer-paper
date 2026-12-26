import type { BrushPreset, Sample, StrokeMark } from './model.js';
import { fromBitmap, inPixels, context, type Context, type CanvasFactory } from './canvas.js';
import { distance } from './precision.js';
import { unit, cylindrical, fromCylindrical, hex, rgb } from './colour.js';
import { check } from '../core/document.js';
const generator = (seed: number) => {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
};
const interpolate = (curve: number[], v: number) => {
  const x = v * (curve.length - 1);
  const i = Math.floor(x);
  return curve[i] + (curve[Math.ceil(x)] - curve[i]) * (x - i);
};
interface Dab {
  random: () => number;
  angle: number;
  point: Sample;
  previous: Sample;
  colour: string;
  tip?: HTMLCanvasElement;
  texture?: HTMLCanvasElement;
}
const stampStyle = (ctx: Context, b: BrushPreset, d: Dab) => {
  if (b.tip === 'smudge') {
    const { x, y } = inPixels(ctx, d.previous);
    const [r, g, blue, a] = ctx.getImageData(x, y, 1, 1).data;
    ctx.globalAlpha *= a / 255;
    return hex([r, g, blue]);
  }
  if (!b.variation.colour) return b.colour;
  const [h, s, l] = cylindrical(rgb(b.colour));
  return hex(fromCylindrical([h + 360 * (d.random() - 0.5) * b.variation.colour, s, l]));
};
const prepare = (ctx: Context, b: BrushPreset, d: Dab) => {
  const p = d.point,
    pressure = p.pressure ?? 0.5;
  const jitter = (v: number) => 1 + v * (d.random() * 2 - 1);
  const radius = b.width * 0.5 * interpolate(b.pressure.size, pressure) * jitter(b.variation.size);
  const tilt = b.tilt ? Math.hypot(p.tiltX ?? 0, p.tiltY ?? 0) / 90 : 0;
  const angle =
    b.angle + (b.twist ? (p.twist ?? 0) : 0) + 360 * b.variation.angle * (d.random() - 0.5);
  const offset = b.width * b.variation.position;
  ctx.translate(p.x + offset * (d.random() - 0.5), p.y + offset * (d.random() - 0.5));
  ctx.rotate((angle * Math.PI) / 180 + (b.follow ? d.angle : 0));
  ctx.scale(Math.max(0.001, radius * (1 + tilt)), Math.max(0.001, radius * b.roundness));
  ctx.globalAlpha *= unit(
    b.flow *
      interpolate(b.pressure.opacity, pressure) *
      interpolate(b.pressure.flow, pressure) *
      jitter(b.variation.opacity),
  );
  if (b.tip === 'glow') ctx.globalCompositeOperation = 'lighter';
};
const drawTip = (ctx: Context, b: BrushPreset, d: Dab) => {
  if (d.tip) {
    ctx.drawImage(d.tip, -1, -1, 2, 2);
    return;
  }
  if (b.tip === 'flat') {
    ctx.fillRect(-1, -1, 2, 2);
    return;
  }
  if (b.tip === 'bristle' || b.tip === 'speckle') {
    for (let j = 0; j < 20; j++) {
      const y = d.random() * 2 - 1;
      if (b.tip === 'bristle') ctx.fillRect(-1, y, 2, 0.05);
      else ctx.fillRect(d.random() * 2 - 1, y, 0.08, 0.08);
    }
    return;
  }
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
};
const grain = (b: BrushPreset, d: Dab) => {
  const { x, y } = d.point;
  if (b.texture === 'canvas') return Math.abs(Math.sin(x / b.scale) * Math.cos(y / b.scale));
  if (b.texture === 'wood') return 0.5 + 0.5 * Math.sin((x + Math.sin(y * 0.08) * 3) / b.scale);
  if (b.texture === 'plaster') return d.random() ** 2;
  return d.random();
};
const stamp = (ctx: Context, b: BrushPreset, d: Dab) => {
  ctx.save();
  const colour = stampStyle(ctx, b, d);
  prepare(ctx, b, d);
  ctx.fillStyle = colour;
  if (b.hardness < 1) {
    const g = ctx.createRadialGradient(0, 0, b.hardness, 0, 0, 1);
    g.addColorStop(0, colour);
    g.addColorStop(1, colour + '00');
    ctx.fillStyle = g;
  }
  if (d.texture) {
    const pattern = ctx.createPattern(d.texture, 'repeat');
    if (pattern) {
      pattern.setTransform({ a: b.scale, d: b.scale });
      ctx.fillStyle = pattern;
    }
  } else if (b.texture !== 'none') {
    const n = grain(b, d);
    ctx.globalAlpha *= 1 - b.depth * (b.invert ? 1 - n : n);
  }
  drawTip(ctx, b, d);
  ctx.restore();
};
const between = (a: Sample, b: Sample, t: number): Sample => ({
  ...b,
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  pressure: (a.pressure ?? 0.5) * (1 - t) + (b.pressure ?? 0.5) * t,
});
const stampPath = (ctx: Context, mark: StrokeMark, factory: CanvasFactory) => {
  const { points, brush: b } = mark;
  const dab: Dab = {
    point: points[0],
    previous: points[0],
    angle: 0,
    random: generator(mark.seed),
    colour: b.colour,
    tip: typeof b.tip === 'object' ? fromBitmap(b.tip, factory) : undefined,
    texture: typeof b.texture === 'object' ? fromBitmap(b.texture, factory) : undefined,
  };
  const step = Math.max(0.25, b.width * b.spacing);
  let next = 0,
    count = 0;
  for (let i = 1; i <= Math.max(1, points.length - 1); i++) {
    const a = points[i - 1],
      end = points[i] ?? a;
    const length = distance(a, end);
    dab.angle = Math.atan2(end.y - a.y, end.x - a.x);
    for (; next <= length; next += step) {
      check(++count <= 200000, 'RENDER_FAILED', 'Brush sample limit exceeded');
      dab.previous = dab.point;
      dab.point = between(a, end, length ? next / length : 0);
      stamp(ctx, b, dab);
    }
    next -= length;
  }
};
// Apply opacity once to the complete stroke. Overlapping dabs control flow only.
export const renderStroke = (ctx: Context, mark: StrokeMark, factory: CanvasFactory) => {
  const { tip, opacity } = mark.brush;
  if (tip === 'erase') {
    if (ctx.globalCompositeOperation === 'source-atop') return;
    ctx.globalCompositeOperation = 'destination-out';
  }
  if (tip === 'smudge' || (opacity === 1 && tip !== 'erase')) {
    ctx.globalAlpha *= opacity;
    stampPath(ctx, mark, factory);
    return;
  }
  const ink = context(factory(ctx.canvas.width, ctx.canvas.height));
  ink.setTransform(ctx.getTransform());
  stampPath(ink, mark, factory);
  ctx.resetTransform();
  ctx.globalAlpha = opacity;
  ctx.drawImage(ink.canvas, 0, 0);
};
