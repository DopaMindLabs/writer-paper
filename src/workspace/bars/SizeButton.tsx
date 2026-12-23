import { cn } from '@/lib/utils';

export interface SizeButtonProps {
  width: number;
  open: boolean;
  onClick: () => void;
  disabled?: boolean;
  labelled?: boolean;
}

export const SizeButton = ({ width, open, onClick, disabled, labelled }: SizeButtonProps) => (
  <button type="button" aria-label="Size and opacity" title="Size and opacity" aria-expanded={open}
    disabled={disabled} onClick={onClick}
    className={cn('size-button flex size-[var(--hit)] flex-none flex-col items-center justify-center gap-0.5 text-xs disabled:opacity-40',
      open ? 'bg-ink text-paper' : 'text-ink')}>
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[var(--glyph)]" fill="none"
      stroke="currentColor" strokeLinecap="round" strokeWidth={Math.min(8.5, 1.5 + (width - 1) / 3.5)}>
      <path d="M4 16C6 6 10 6 12 12S18 18 20 8" />
    </svg>
    {labelled && 'Size'}
  </button>
);
