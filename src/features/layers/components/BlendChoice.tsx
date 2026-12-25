import type { Layer } from '@dopamindlabs/writer-paper/drawing';
import { Choice } from '@/shared/components/controls/Choice';
import { optionNames } from '@/shared/utils/options';

const blendLabels = {
  'source-over': 'Normal', multiply: 'Multiply', screen: 'Screen', overlay: 'Overlay', darken: 'Darken',
  lighten: 'Lighten', 'soft-light': 'Soft light', 'hard-light': 'Hard light',
  'color-burn': 'Colour burn', 'color-dodge': 'Colour dodge', difference: 'Difference', exclusion: 'Exclusion',
  hue: 'Hue', saturation: 'Saturation', color: 'Colour', luminosity: 'Luminosity',
} as const satisfies Record<Layer['blend'], string>;
const blendModes = optionNames(blendLabels);
const blendNames = blendModes.map(mode => blendLabels[mode]);

interface Props {
  readonly value: Layer['blend'];
  readonly disabled: boolean;
  readonly onChange: (blend: Layer['blend']) => void;
}

export const BlendChoice = ({ value, disabled, onChange }: Props) => (
  <Choice label="Blend" disabled={disabled} options={blendNames} className="flex-1"
    value={blendLabels[value]}
    onChange={(name) => {
      const mode = blendModes.find(candidate => blendLabels[candidate] === name);
      if (mode) onChange(mode);
    }} />
);
