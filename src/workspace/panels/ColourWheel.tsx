import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cylindrical, fromCylindrical, harmony, hex, rgb } from '@dopamindlabs/writer-paper/drawing';

export type HarmonyKind = Parameters<typeof harmony>[1];

export interface ColourWheelProps {
  colour: string;
  onChange: (colour: string) => void;
  /** Marks the related hues on the ring and hides the shade square. */
  harmony?: HarmonyKind;
  size?: number;
}

const hues = 'conic-gradient(from 90deg,hsl(0 75% 52%),hsl(60 75% 52%),hsl(120 60% 45%),hsl(180 65% 45%),hsl(240 65% 58%),hsl(300 60% 52%),hsl(360 75% 52%))';
const mark = 'pointer-events-none absolute size-4 -translate-1/2 rounded-full border-2 border-white outline outline-[#111]';
const keys: Record<string, [number, number]> = {
  ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1],
};
const limit = (value: number) => Math.min(1, Math.max(0, value));

/** Drag, or use the arrow keys on the ring for hue and on the square for shade. */
export const ColourWheel = ({ colour, onChange, harmony: kind, size = 232 }: ColourWheelProps) => {
  const [angle, saturation, value] = cylindrical(rgb(colour), 'hsv');
  // Grey has no hue in RGB. Remember where the ring is while the shade is neutral.
  const [last, remember] = useState(angle);
  const hue = saturation ? angle : last;
  const turn = (next: number) => {
    const degrees = (next + 360) % 360;
    remember(degrees);
    if (saturation) onChange(hex(fromCylindrical([degrees, saturation, value], 'hsv')));
  };
  const shade = (s: number, v: number) => {
    remember(hue);
    onChange(hex(fromCylindrical([hue, limit(s), limit(v)], 'hsv')));
  };
  const drag = (event: PointerEvent<HTMLElement>, pick: (x: number, y: number) => void) => {
    if (event.type === 'pointerdown') event.currentTarget.setPointerCapture(event.pointerId);
    else if (!event.buttons) return;
    const box = event.currentTarget.getBoundingClientRect();
    pick((event.clientX - box.left) / (box.width || 1), (event.clientY - box.top) / (box.height || 1));
  };
  const aim = (x: number, y: number) => { turn((Math.atan2(y - 0.5, x - 0.5) * 180) / Math.PI); };
  const press = (event: KeyboardEvent, act: (x: number, y: number) => void) => {
    const step = keys[event.key];
    if (!step) return;
    event.preventDefault();
    act(...step);
  };
  const pick = (event: PointerEvent<HTMLElement>) => { drag(event, (x, y) => { shade(x, 1 - y); }); };
  const spin = (event: PointerEvent<HTMLElement>) => { drag(event, aim); };
  const marks = kind ? harmony(colour, kind).map((c) => cylindrical(rgb(c), 'hsv')[0]) : [hue];
  return (
    <div className="relative mx-auto flex-none" style={{ width: size, height: size }}>
      <div
        role="slider" tabIndex={0} aria-label="Hue" aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round(hue)}
        aria-valuetext={`${Math.round(hue)}°`}
        className="absolute inset-0 touch-none rounded-full"
        style={{ background: hues, mask: 'radial-gradient(closest-side,transparent calc(100% - 25px),#000 calc(100% - 24px))' }}
        onPointerDown={spin} onPointerMove={spin}
        onKeyDown={(event) => { press(event, (x, y) => { turn(hue + (x + y) * 5); }); }}
      />
      {marks.map((angle, index) => (
        <span key={index} className={mark} style={{
          left: size / 2 + (size / 2 - 12) * Math.cos((angle * Math.PI) / 180),
          top: size / 2 + (size / 2 - 12) * Math.sin((angle * Math.PI) / 180),
        }} />
      ))}
      {!kind && (
        <div
          role="slider" tabIndex={0} aria-label="Shade" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}
          aria-valuetext={`Strength ${Math.round(saturation * 100)}%, brightness ${Math.round(value * 100)}%`}
          className="absolute inset-[26%] touch-none"
          style={{ background: `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hue} 100% 50%))` }}
          onPointerDown={pick} onPointerMove={pick}
          onKeyDown={(event) => { press(event, (x, y) => { shade(saturation + x * 0.04, value + y * 0.04); }); }}
        >
          <span className={mark} style={{ left: `${saturation * 100}%`, top: `${(1 - value) * 100}%` }} />
        </div>
      )}
    </div>
  );
};
