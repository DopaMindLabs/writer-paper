import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import type { BrushSectionProps } from './BrushEditor';

const curves = [['size', 'Size'], ['opacity', 'Opacity'], ['flow', 'Flow']] as const;
const rising = [0.2, 0.65, 1];
const level = [1, 1];

export const BrushPen = ({ preset, onChange }: BrushSectionProps) => <>
  <h3 className="caption">Pressure changes</h3>
  {curves.map(([key, label]) => {
    const curve = preset.pressure[key];
    const on = curve.some((value) => value !== curve[0]);
    const points = curve.map((value, index) => `${4 + (index / (curve.length - 1)) * 48},${40 - value * 36}`).join(' ');
    return (
      <div key={key} className="flex items-center gap-3.5">
        <svg width="56" height="44" aria-hidden="true" className="flex-none border border-rule">
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" opacity={on ? 1 : 0.5} />
        </svg>
        <SwitchRow label={label} checked={on} onChange={(next) => {
          onChange({ pressure: { ...preset.pressure, [key]: next ? rising : level } });
        }} />
      </div>
    );
  })}
  <h3 className="caption mt-4">Pen angle</h3>
  <SwitchRow label="Tilt widens the stroke" checked={preset.tilt} onChange={(tilt) => { onChange({ tilt }); }} />
  <SwitchRow label="Barrel turn rotates the brush" checked={preset.twist} onChange={(twist) => { onChange({ twist }); }} />
</>;
