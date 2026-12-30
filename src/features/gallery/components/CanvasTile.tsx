import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { Icon } from '@dopamindlabs/writer-ui/Icon';
import { Film } from '@dopamindlabs/writer-ui/icons';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { DrawingImage } from '@/shared/components/DrawingImage';

export interface CanvasTileProps {
  title: string;
  detail: string;
  frame?: number;
  drawing: DrawingDocument;
  /** The search words to pick out in the title. */
  match?: string;
  /** Set while choosing several canvases. Leave out otherwise. */
  selected?: boolean;
  onOpen: () => void;
}

export const CanvasTile = ({ title, detail, drawing, frame, match = '', selected, onOpen }: CanvasTileProps) => {
  const at = match ? title.toLowerCase().indexOf(match.toLowerCase()) : -1;
  return (
    <ButtonBase onClick={onOpen} aria-pressed={selected} className="block w-full text-left">
      <span className={cn('relative grid aspect-[7/5] place-items-center overflow-hidden bg-white outline',
        selected ? 'outline-2 outline-ink' : 'outline-rule')}>
        <DrawingImage drawing={drawing} frame={frame} width={260} className="absolute inset-0 h-full object-cover" />
        {drawing.frames.length > 1 && (
          <span className="absolute right-2 bottom-2 grid size-6 place-items-center bg-white text-[#111]">
            <Icon icon={Film} role="img" aria-label="Flipbook" />
          </span>
        )}
      </span>
      <span className="title mt-2.5 block truncate text-base">
        {at < 0 ? title : <>
          {title.slice(0, at)}<b className="font-semibold">{title.slice(at, at + match.length)}</b>{title.slice(at + match.length)}
        </>}
      </span>{' '}
      <span className="caption block">{detail}</span>
    </ButtonBase>
  );
};
