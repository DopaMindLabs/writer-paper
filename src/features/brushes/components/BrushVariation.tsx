import { Slider } from '@/shared/components/controls/Slider';
import type { BrushSectionProps } from './BrushEditor';

const parts = [
  ['size', 'Size'], ['angle', 'Angle'], ['position', 'Position'], ['opacity', 'Opacity'], ['colour', 'Colour'],
] as const;

/** How far each mark may wander from the setting. */
export const BrushVariation = ({ preset, onChange }: BrushSectionProps) => parts.map(([key, label]) => (
  <Slider key={key} label={label} value={Math.round(preset.variation[key] * 100)} format={(n) => `${n}%`}
    onChange={(value) => { onChange({ variation: { ...preset.variation, [key]: value / 100 } }); }} />
));
