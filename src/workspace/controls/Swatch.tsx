import { cn } from '@/lib/utils';

export interface SwatchProps {
  colour: string;
  label: string;
  selected?: boolean;
  onSelect: () => void;
  disabled?: boolean;
  className?: string;
}

/** One flat colour. The double outline marks the chosen one, so choice never rests on colour. */
export const Swatch = ({ colour, label, selected, onSelect, disabled, className }: SwatchProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    aria-pressed={selected}
    disabled={disabled}
    onClick={onSelect}
    style={{ background: colour === 'transparent' ? 'var(--check)' : colour }}
    className={cn(
      'size-6 flex-none border border-ink/15 disabled:opacity-40',
      selected && 'shadow-[0_0_0_2px_var(--color-paper),0_0_0_3px_var(--color-ink)]',
      className,
    )}
  />
);
