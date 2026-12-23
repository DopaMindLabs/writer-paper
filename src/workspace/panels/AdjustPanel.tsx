import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { Adjustments } from '@dopamindlabs/writer-paper/drawing';
import { Action } from '../controls/Action';
import { Chips } from '../controls/Chips';
import { IconButton } from '../controls/IconButton';
import { Slider } from '../controls/Slider';
import { Window } from '../controls/Window';

export interface AdjustPanelProps {
  value: Adjustments;
  onChange: (value: Adjustments) => void;
  onApply: () => void;
  onCancel: () => void;
  className?: string;
}

const levels = [
  ['hue', 'Hue', 180], ['saturation', 'Saturation', 1], ['lightness', 'Lightness', 1],
  ['brightness', 'Brightness', 1], ['contrast', 'Contrast', 1],
] as const;
const tones = { Shadows: 'shadows', Midtones: 'midtones', Highlights: 'highlights' } as const;
type Tone = keyof typeof tones;
const balance = ['Cyan to red', 'Magenta to green', 'Yellow to blue'];
const effects = {
  Blur: { blur: 4 }, Sharpen: { sharpen: 0.5 }, Greyscale: { greyscale: true }, Invert: { invert: true },
} as const satisfies Record<string, Adjustments>;
type Effect = keyof typeof effects;
const effectNames = Object.keys(effects) as Effect[];
const signed = (value: number) => (value > 0 ? `+${value}` : String(value).replace('-', '−'));

/** Nothing is kept until Apply. Every slider starts in the middle. */
export const AdjustPanel = ({ value, onChange, onApply, onCancel, className }: AdjustPanelProps) => {
  const [tone, choose] = useState<Tone>('Midtones');
  const mix = value[tones[tone]] ?? [0, 0, 0];
  const isOn = (effect: Effect) => Object.keys(effects[effect]).some((key) => Boolean(value[key as keyof Adjustments]));
  const toggle = (effect: Effect) => {
    const next: Adjustments = { ...value, ...effects[effect] };
    if (isOn(effect)) for (const key of Object.keys(effects[effect])) Reflect.deleteProperty(next, key);
    onChange(next);
  };
  return (
    <Window title="Adjust" onClose={onCancel} className={className}
      actions={<IconButton icon={RotateCcw} label="Reset" onClick={() => { onChange({}); }} />}
      footer={<><Action className="flex-1" onClick={onCancel}>Cancel</Action>
        <Action kind="primary" className="flex-1" onClick={onApply}>Apply</Action></>}>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-2 p-4">
          {levels.map(([key, label, range]) => (
            <Slider key={key} label={label} kind="middle" min={-100} max={100} format={signed}
              value={Math.round(((value[key] ?? 0) / range) * 100)}
              onChange={(next) => { onChange({ ...value, [key]: (next / 100) * range }); }} />
          ))}
        </div>
        <div className="flex flex-col gap-2 border-t border-rule p-4">
          <h3 className="caption">Colour balance</h3>
          <Chips label="Tones" options={Object.keys(tones) as Tone[]} value={tone} onChange={choose} />
          {balance.map((label, index) => (
            <Slider key={label} label={label} kind="middle" min={-100} max={100} format={signed}
              value={Math.round(mix[index] * 100)}
              onChange={(next) => {
                onChange({ ...value, [tones[tone]]: mix.map((old, i) => (i === index ? next / 100 : old)) });
              }} />
          ))}
        </div>
        <div className="border-t border-rule p-4">
          <Slider label="Blur" value={(value.blur ?? 0)*100/64} onChange={n=>onChange({...value,blur:n*64/100})}/>
          <Slider label="Sharpen" value={(value.sharpen ?? 0)*100} onChange={n=>onChange({...value,sharpen:n/100})}/>
          <Chips label="Effects" options={effectNames} value={effectNames.filter(isOn)} onChange={toggle} />
        </div>
      </div>
    </Window>
  );
};
