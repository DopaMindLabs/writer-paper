import { Star } from '@dopamindlabs/writer-ui/icons';
import type { Palette } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { ColourStrip } from './ColourStrip';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';

export interface PaletteRowProps {
  palette: Palette;
  colour: string;
  onColour: (colour: string) => void;
  onFavourite: () => void;
}

export const PaletteRow = ({ palette, colour, onColour, onFavourite }: PaletteRowProps) => (
  <div>
    <div className="flex items-center">
      <h3 className={cn('flex-1', palette.colours.includes(colour) ? 'font-medium text-ink' : 'text-ink-2')}>{palette.name}</h3>
      <IconButton variant="tool"
        icon={Star}
        label={`${palette.favourite ? 'Remove' : 'Add'} ${palette.name} ${palette.favourite ? 'from' : 'to'} favourites`}
        onClick={onFavourite}
        className={palette.favourite ? 'text-ink [&_svg]:fill-current' : ''}
      />
    </div>
    <ColourStrip name={palette.name} colours={palette.colours} value={colour} onChange={onColour} />
  </div>
);
