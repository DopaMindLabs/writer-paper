import { Chips } from '../controls/Chips';
import { Slider } from '../controls/Slider';
import { Switch } from '../controls/Switch';
import type { BrushSectionProps } from './BrushEditor';

const textures = { None: 'none', Grain: 'grain', Wood: 'wood', Canvas: 'canvas', Plaster: 'plaster' } as const;
type Texture = keyof typeof textures;
const names = Object.keys(textures) as Texture[];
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
    <Switch label="Invert texture" checked={preset.invert} disabled={none} onChange={(invert) => { onChange({ invert }); }} />
  </>;
};
