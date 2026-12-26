import { Chips } from '@/shared/components/controls/Chips';
import { Slider } from '@/shared/components/controls/Slider';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { optionNames } from '@/shared/utils/options';
import type { BrushSectionProps } from './BrushEditor';

const textures = { None: 'none', Grain: 'grain', Wood: 'wood', Canvas: 'canvas', Plaster: 'plaster' } as const;
const names = optionNames(textures);
const percent = (value: number) => `${value}%`;

export const BrushTexture = ({ preset, onChange }: BrushSectionProps) => {
  const none = preset.texture === 'none';
  return <>
    <Chips label="Texture" options={names} value={names.filter((name) => textures[name] === preset.texture)}
      onChange={(name) => { onChange({ texture: textures[name] }); }} />
    <Slider label="Scale" min={10} max={1000} value={Math.round(preset.scale * 100)} format={percent} disabled={none}
      onChange={(value) => { onChange({ scale: value / 100 }); }} />
    <Slider label="Depth" value={Math.round(preset.depth * 100)} format={percent} disabled={none}
      onChange={(value) => { onChange({ depth: value / 100 }); }} />
    <SwitchRow label="Invert texture" checked={preset.invert} disabled={none} onChange={(invert) => { onChange({ invert }); }} />
  </>;
};
