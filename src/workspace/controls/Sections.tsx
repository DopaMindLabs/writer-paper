import { cn } from '@/lib/utils';

export interface SectionsProps<T extends string> {
  label: string;
  items: readonly T[];
  value: T;
  onChange: (item: T) => void;
  /** Across the top of a panel, or down the side of a window. */
  across?: boolean;
  className?: string;
}

export const Sections = <T extends string>({ label, items, value, onChange, across, className }: SectionsProps<T>) => (
  <nav
    aria-label={label}
    className={cn(across ? 'flex gap-[18px] overflow-x-auto border-b border-rule' : 'bg-paper-2 py-2', className)}
  >
    {items.map((item) => (
      <button
        key={item}
        type="button"
        aria-current={item === value || undefined}
        onClick={() => { onChange(item); }}
        className={cn(
          'min-h-[var(--hit)] whitespace-nowrap',
          across ? 'pb-2' : 'block w-full px-4 py-2 text-left',
          item === value ? 'font-medium text-ink' : 'text-ink-2',
          item === value && (across
            ? 'shadow-[inset_0_-1px_var(--color-ink)]'
            : 'bg-paper shadow-[inset_1px_0_var(--color-ink)]'),
        )}
      >
        {item}
      </button>
    ))}
  </nav>
);
