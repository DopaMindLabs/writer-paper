import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { SquarePen } from '@dopamindlabs/writer-ui/icons';
import type { BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { brushLabel } from '@/features/brushes/data/brushCatalogue';
import { BrushPreview } from './BrushPreview';

export interface BrushTileProps {
  preset: BrushPreset;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  /** Phones list brushes in rows. */
  row?: boolean;
}

export const BrushTile = ({ preset, selected, onSelect, onEdit, row }: BrushTileProps) => (
  <div className={cn(
    'relative flex',
    row ? 'items-center border-b border-rule last:border-b-0' : 'items-end',
    selected && (row ? 'chosen-row' : 'outline-2 outline-ink'),
  )}>
    <ButtonBase
      aria-pressed={selected}
      onClick={onSelect}
      className={cn('min-w-0 flex-1 text-left', row ? 'list-row grid min-h-14 grid-cols-[136px_1fr] items-center gap-5 px-4' : 'px-3 py-2.5')}
    >
      <BrushPreview preset={preset} />
      <span className={cn('block', !row && 'mt-1 pr-6', selected ? 'font-medium text-ink' : 'text-ink-2')}>
        {brushLabel(preset.name)}
      </span>
    </ButtonBase>
    {selected && (
      <IconButton variant="tool"
        icon={SquarePen}
        label={`Edit ${brushLabel(preset.name)}`}
        onClick={onEdit}
        className={row ? 'mr-2' : 'absolute right-1 bottom-1.5'}
      />
    )}
  </div>
);
