import { cylindrical, fromCylindrical, unit, type RGB } from './colour.js';
import type { Adjustments } from './model.js';
import { type Context } from './canvas.js';
const tone = (v: number, options: Adjustments) => {
  if (v < 85) return options.shadows;
  if (v < 170) return options.midtones;
  return options.highlights;
};
export const adjustColour = (rgb: RGB, o: Adjustments): RGB => {
  const [h, s, l] = cylindrical(rgb);
  const values = fromCylindrical([
    h + (o.hue ?? 0),
    o.greyscale ? 0 : unit(s + (o.saturation ?? 0)),
    unit(l + (o.lightness ?? 0)),
  ]);
  const balance = tone(l * 255, o);
  const adjust = (i: number) => {
    const n = values[i] / 255 + (balance?.[i] ?? 0);
    const value = unit((n - 0.5) * (1 + (o.contrast ?? 0)) + 0.5 + (o.brightness ?? 0));
    return 255 * (o.invert ? 1 - value : value);
  };
  return [adjust(0), adjust(1), adjust(2)];
};
const sharpen = (image: ImageData, strength: number) => {
  const { width: w, height: h, data } = image;
  const copy = data.slice();
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++)
      for (let c = 0; c < 3; c++) {
        const i = 4 * (y * w + x) + c;
        data[i] +=
          strength * (4 * copy[i] - copy[i - 4] - copy[i + 4] - copy[i - 4 * w] - copy[i + 4 * w]);
      }
};
export const adjustImage = (ctx: Context, o: Adjustments) => {
  const { width, height } = ctx.canvas;
  if (o.blur) {
    ctx.save();
    ctx.resetTransform();
    ctx.globalCompositeOperation = 'copy';
    ctx.filter = 'blur(' + String(o.blur) + 'px)';
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.restore();
  }
  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    data.set(adjustColour([data[i], data[i + 1], data[i + 2]], o), i);
  }
  if (o.sharpen) sharpen(image, o.sharpen);
  ctx.putImageData(image, 0, 0);
};
