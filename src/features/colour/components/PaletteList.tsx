import { Plus } from '@dopamindlabs/writer-ui/icons';
import { useState } from 'react';
import type { Palette } from '@dopamindlabs/writer-paper/drawing';
import { Chips } from '@/shared/components/controls/Chips';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { PaletteRow } from './PaletteRow';

export interface PaletteListProps {
  palettes: readonly Palette[];
  onPalettes: (palettes: Palette[]) => void;
  colour: string;
  recent: readonly string[];
  onColour: (colour: string) => void;
}

export const PaletteList = ({ palettes, onPalettes, colour, onColour, recent }: PaletteListProps) => {
  const [show, filter] = useState<'Favourites' | 'All'>('All');
  const shown = palettes.filter(({ favourite }) => show === 'All' || favourite);
  const add = () => {
    filter('All');
    onPalettes([{ name: `Palette ${palettes.length + 1}`, colours: [...new Set([colour,...recent])] }, ...palettes]);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center justify-between">
        <Chips label="Show" options={['Favourites', 'All'] as const} value={show} onChange={filter} />
        <IconButton variant="tool" icon={Plus} label="New palette" disabled={palettes.length>=256} onClick={add} />
      </div>
      <div className="-m-1 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-1">
        {shown.map((palette) => (
          <PaletteRow key={palette.name} {...{ palette, colour, onColour }} onFavourite={() => {
            onPalettes(palettes.map((item) => (item === palette ? { ...item, favourite: !item.favourite } : item)));
          }} />
        ))}
        {!shown.length && <p className="caption">No favourites yet. Choose All, then star the palettes you use most.</p>}
      </div>
    </div>
  );
};
