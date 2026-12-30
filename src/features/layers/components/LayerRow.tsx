import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { CornerLeftDown, EllipsisVertical, Eye, EyeOff, Lock } from '@dopamindlabs/writer-ui/icons';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Icon } from '@dopamindlabs/writer-ui/Icon';
import { LayerThumbnail } from './LayerThumbnail';

export interface LayerRowProps {
  drawing: DrawingDocument;
  index: number;
  frame: number;
  selected: boolean;
  menuOpen: boolean;
  onSelect: () => void;
  onVisible: () => void;
  onMenu: () => void;
}

export const LayerRow = ({ drawing, index, frame, selected, menuOpen, onSelect, onVisible, onMenu }: LayerRowProps) => {
  const layer = drawing.frames[frame].layers[index];
  return (
    <li className={cn('flex min-h-[50px] items-center gap-2.5 pr-2 pl-3', layer.group && 'pl-8', selected && 'chosen-row')}>
      {layer.clip && <Icon icon={CornerLeftDown} role="img" aria-label="Clipped to the layer below" />}
      <LayerThumbnail drawing={drawing} frame={frame} index={index} />
      <ButtonBase
        aria-pressed={selected}
        onClick={onSelect}
        className={cn('min-h-[var(--hit)] min-w-0 flex-1 truncate text-left', selected ? 'font-medium text-ink' : 'text-ink-2')}
      >
        {layer.name}
      </ButtonBase>
      {layer.locked && <Icon icon={Lock} role="img" aria-label="Locked" className="text-ink-2" />}
      <IconButton variant="tool" icon={EllipsisVertical} label={`${layer.name} options`} active={selected && menuOpen} onClick={onMenu}
          className={selected ? undefined : 'layer-options'} />
      <IconButton variant="tool"
        icon={layer.visible ? Eye : EyeOff}
        label={`${layer.visible ? 'Hide' : 'Show'} ${layer.name}`}
        onClick={onVisible}
      />
    </li>
  );
};
