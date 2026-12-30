import { Chips } from '@/shared/components/controls/Chips';
import { Slider } from '@/shared/components/controls/Slider';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { optionNames } from '@/shared/utils/options';
import type { BrushSectionProps } from './BrushEditor';

const tips = { Round: 'round', Flat: 'flat', Bristle: 'bristle', Speckle: 'speckle', Glow: 'glow', Smudge: 'smudge' } as const;
const tipNames = optionNames(tips);
const percent = (value: number) => `${value}%`;

export const BrushShape = ({ preset, onChange }: BrushSectionProps) => <>
  <Chips label="Tip" options={tipNames} value={tipNames.filter((name) => tips[name] === preset.tip)}
    onChange={(name) => { onChange({ tip: tips[name] }); }} />
  <Slider label="Size" track="wedge" min={1} step={0.5} value={preset.width} format={(n) => `${n} px`} onChange={(width) => { onChange({ width }); }} />
  {([['hardness', 'Hardness'], ['flow', 'Flow'], ['opacity', 'Opacity'], ['spacing', 'Spacing'], ['roundness', 'Roundness']] as const).map(([key, label]) => (
    <Slider key={key} label={label} min={key==='spacing'||key==='roundness'?1:0} max={key==='spacing'?400:100} value={Math.round(preset[key] * 100)} format={percent}
      onChange={(value) => { onChange({ [key]: value / 100 }); }} />
  ))}
  <Slider label="Rotation" step={0.5} min={0} max={360} value={preset.angle} format={(n) => `${n}°`} onChange={(angle) => { onChange({ angle }); }} />
  <SwitchRow label="Turn with the stroke" checked={preset.follow} onChange={(follow) => { onChange({ follow }); }} />
</>;
