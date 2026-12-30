import { context, createCanvas, fromBitmap, type Context } from './canvas.js';
import { cylindrical, fromCylindrical, hex, rgb } from './colour.js';
import type { BrushPreset } from './model.js';

const variants = 12;

const shiftHue = (colour: string, amount: number) => {
  if (!amount) return colour;
  const [h, s, l] = cylindrical(rgb(colour));
  return hex(fromCylindrical([h + 360 * amount, s, l]));
};

const tipPaint = (ctx: Context, colour: string, hardness: number) => {
  if (hardness === 1) return colour;
  const gradient = ctx.createRadialGradient(0, 0, hardness, 0, 0, 1);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, colour + '00');
  return gradient;
};

const drawTip = (ctx: Context, tip: BrushPreset['tip'], random: () => number) => {
  if (tip === 'flat') ctx.fillRect(-1, -1, 2, 2);
  else if (tip === 'bristle')
    for (let i = 0; i < 24; i++) {
      ctx.globalAlpha = 0.3 + 0.7 * random();
      ctx.fillRect(-1, random() * 2 - 1, 2, 0.05);
    }
  else if (tip === 'speckle')
    for (let i = 0; i < 20; i++) ctx.fillRect(random() * 2 - 1, random() * 2 - 1, 0.08, 0.08);
  else {
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
  }
};

/** Draws the tip once per variant, so that each dab only copies an image. */
export const brushTips = (brush: BrushPreset, scale: number, random: () => number) => {
  const { tip, colour, hardness, variation } = brush;
  if (typeof tip === 'object') return [fromBitmap(tip)];
  const size = Math.min(256, Math.max(4, Math.ceil(brush.width * scale)));
  const count = tip === 'speckle' || variation.colour ? variants : 1;
  return Array.from({ length: count }, () => {
    const ctx = context(createCanvas(size, size));
    ctx.setTransform(size / 2, 0, 0, size / 2, size / 2, size / 2);
    ctx.fillStyle = tipPaint(ctx, shiftHue(colour, (random() - 0.5) * variation.colour), hardness);
    drawTip(ctx, tip, random);
    return ctx.canvas;
  });
};
