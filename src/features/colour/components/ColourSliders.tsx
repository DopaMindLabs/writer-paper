import { useState } from 'react';
import { cylindrical, fromCylindrical, hex, rgb, type RGB } from '@dopamindlabs/writer-paper/drawing';
import { Chips } from '@/shared/components/controls/Chips';
import { ColourChannel } from './ColourChannel';

export interface ColourSlidersProps {
  colour: string;
  onChange: (colour: string) => void;
}

const replace = (values: RGB, index: number, value: number): RGB => {
  const next: RGB = [...values];
  next[index] = value;
  return next;
};
const spectrum = 'red,yellow,lime,cyan,blue,magenta,red';

export const ColourSliders = ({ colour, onChange }: ColourSlidersProps) => {
  const [model, choose] = useState<'HSL' | 'HSV'>('HSL');
  const kind = model === 'HSL' ? 'hsl' : 'hsv';
  const channels = rgb(colour);
  const wheel = cylindrical(channels, kind);
  const mix = (index: number, value: number) => hex(fromCylindrical(replace(wheel, index, value), kind));
  return (
    <div className="flex flex-col gap-2">
      {(['Red', 'Green', 'Blue'] as const).map((name, index) => (
        <ColourChannel key={name} label={name[0]} name={name} max={255} value={channels[index]}
          ramp={`${hex(replace(channels, index, 0))},${hex(replace(channels, index, 255))}`}
          onChange={(value) => { onChange(hex(replace(channels, index, value))); }} />
      ))}
      <Chips label="Second model" options={['HSL', 'HSV'] as const} value={model} onChange={choose}
        className="mt-2 border-t border-rule pt-4" />
      <ColourChannel label="H" name="Hue" max={360} unit="°" value={wheel[0]} ramp={spectrum}
        onChange={(value) => { onChange(mix(0, value % 360)); }} />
      <ColourChannel label="S" name="Saturation" max={100} value={wheel[1] * 100} ramp={`${mix(1, 0)},${mix(1, 1)}`}
        onChange={(value) => { onChange(mix(1, value / 100)); }} />
      <ColourChannel label={model[2]} name={model === 'HSL' ? 'Lightness' : 'Brightness'} max={100} value={wheel[2] * 100}
        ramp={`${mix(2, 0)},${mix(2, 0.5)},${mix(2, 1)}`} onChange={(value) => { onChange(mix(2, value / 100)); }} />
    </div>
  );
};
