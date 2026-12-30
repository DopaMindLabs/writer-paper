import { Pipette, Shuffle, X } from '@dopamindlabs/writer-ui/icons';
import { useState } from 'react';
import { harmony, type Palette } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { ColourStrip } from './ColourStrip';
import { Chips } from '@/shared/components/controls/Chips';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Sections } from '@/shared/components/controls/Sections';
import { Swatch } from '@/shared/components/controls/Swatch';
import { optionNames } from '@/shared/utils/options';
import { ColourSliders } from './ColourSliders';
import { ColourWheel, type HarmonyKind } from './ColourWheel';
import { HexField } from './HexField';
import { PaletteList } from './PaletteList';

export const colourViews = ['Wheel', 'Sliders', 'Harmony', 'Palettes'] as const;
export type ColourView = (typeof colourViews)[number];
const kinds = {
  Opposite: 'opposite', Split: 'split', Near: 'near', Three: 'three', Four: 'four',
} as const satisfies Record<string, HarmonyKind>;
const harmonies = optionNames(kinds);

export interface ColourPanelProps {
  colour: string;
  previous: string;
  onChange: (colour: string) => void;
  recent: readonly string[];
  palettes: readonly Palette[];
  onPalettes: (palettes: Palette[]) => void;
  onPick: () => void;
  onClose?: () => void;
  view?: ColourView;
  className?: string;
}

export const ColourPanel = (props: ColourPanelProps) => {
  const { colour, previous, onChange, recent, palettes, onPalettes, onPick, className } = props;
  const [view, open] = useState(props.view ?? 'Wheel');
  const [kind, relate] = useState<(typeof harmonies)[number]>('Three');
  const related = kinds[kind];
  return (
    <div className={cn('flex min-h-0 flex-col gap-4 bg-paper px-5 pt-3.5 pb-4', className)}>
      <div className="flex items-center">
        <Sections across label="Colour views" items={colourViews} value={view} onChange={open} className="min-w-0 flex-1" />
        {props.onClose && <IconButton variant="tool" label="Close" icon={X} onClick={props.onClose}/>}
      </div>
      <div className="-m-1 flex min-h-0 flex-1 flex-col gap-4 overflow-auto p-1">
        {view === 'Wheel' && <>
          <ColourWheel colour={colour} onChange={onChange} />
          <div role="group" aria-label="Recent colours" className="flex flex-wrap gap-2 p-1">
            {recent.map((item) => (
              <Swatch key={item} colour={item} label={item} selected={item === colour} onSelect={() => { onChange(item); }} />
            ))}
          </div>
        </>}
        {view === 'Sliders' && <ColourSliders colour={colour} onChange={onChange} />}
        {view === 'Harmony' && <>
          <ColourWheel colour={colour} onChange={onChange} harmony={related} size={200} />
          <Chips label="Harmony" options={harmonies} value={kind} onChange={relate} className="gap-1 [&>button]:px-2" />
          <ColourStrip name="Related colours" colours={harmony(colour, related)} value={colour} onChange={onChange} className="h-11" />
        </>}
        {view === 'Palettes' && <PaletteList {...{ palettes, onPalettes, colour, recent }} onColour={onChange} />}
      </div>
      <div className="flex flex-none items-center gap-3">
        <div className="relative flex-none focus-within:outline">
          <span role="img" aria-label={`New colour ${colour}, previous colour ${previous}`} className="flex h-8 w-16">
          <span className="flex-1" style={{ background: colour }} />
          <span className="flex-1" style={{ background: previous }} />
          </span>
          <input type="color" aria-label="Ink colour" value={colour} onChange={e=>onChange(e.currentTarget.value)}
            className="absolute top-0 left-0 size-8 cursor-pointer opacity-0"/>
        </div>
        <HexField key={colour} colour={colour} onChange={onChange} />
        <IconButton variant="tool" icon={Shuffle} label="Random colour" className="ml-auto" onClick={() => {
          onChange(`#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')}`);
        }} />
        <IconButton variant="tool" icon={Pipette} label="Pick colour" onClick={onPick} />
      </div>
    </div>
  );
};
