import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChipsProps<T extends string> {
  label: string;
  options: readonly T[];
  /** A single choice, or a list when several can be on. */
  value: T | readonly T[];
  onChange: (option: T) => void;
  icons?: Partial<Record<T, LucideIcon>>;
  className?: string;
}

export const Chips = <T extends string>({ label, options, value, onChange, icons, className }: ChipsProps<T>) => (
  <div role="group" aria-label={label} className={cn('flex flex-wrap gap-1.5', className)}>
    {options.map((option) => {
      const on = Array.isArray(value) ? value.includes(option) : value === option;
      const Icon: LucideIcon | undefined = icons?.[option];
      return (
        <button
          key={option}
          type="button"
          aria-pressed={on}
          onClick={() => { onChange(option); }}
          className={cn(
            'inline-flex h-[max(28px,var(--hit))] items-center gap-2 border px-3 text-xs whitespace-nowrap',
            on ? 'border-ink bg-ink text-paper' : 'border-rule text-ink',
          )}
        >
          {Icon && <Icon aria-hidden="true" strokeWidth={1.5} className="size-3.5" />}
          {option}
        </button>
      );
    })}
  </div>
);
