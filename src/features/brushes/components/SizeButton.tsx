import { StrokeSample } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';

export interface SizeButtonProps {
  width: number;
  open: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export const SizeButton = ({ width, open, onClick, disabled }: SizeButtonProps) => (
  <button type="button" aria-label="Size and opacity" title="Size and opacity" aria-expanded={open}
    disabled={disabled} onClick={onClick}
    className={cn('size-button flex size-[var(--hit)] flex-none flex-col items-center justify-center gap-0.5 text-xs disabled:opacity-40',
      open ? 'bg-ink text-paper' : 'text-ink')}>
    <StrokeSample className="size-[var(--glyph)]" strokeWidth={Math.min(8.5, 1.5 + (width - 1) / 3.5)} />
  </button>
);
