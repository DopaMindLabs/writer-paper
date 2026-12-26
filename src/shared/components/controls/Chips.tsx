import { Chip } from '@dopamindlabs/writer-ui/Chip';
import type { LucideIcon } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';

export interface ChipsProps<T extends string> {
  label: string;
  options: readonly T[];
  /** A single choice, or a list when several can be on. */
  value: T | readonly T[];
  onChange: (option: T) => void;
  icons?: Partial<Record<T, LucideIcon>>;
  /** A colour square in place of an icon. */
  swatches?: Partial<Record<T, string>>;
  className?: string;
}

export const Chips = <T extends string>({ label, options, value, onChange, icons, swatches, className }: ChipsProps<T>) => (
  <div role="group" aria-label={label} className={cn('flex flex-wrap gap-1.5', className)}>
    {options.map((option) => {
      const on = Array.isArray(value) ? value.includes(option) : value === option;
      const Icon: LucideIcon | undefined = icons?.[option];
      return (
        <Chip
          key={option}
          active={on}
          onClick={() => { onChange(option); }}
          className="h-[max(28px,var(--hit))] gap-2 px-3 py-0 text-xs font-normal tracking-normal whitespace-nowrap"
        >
          {Icon && <Icon aria-hidden="true" strokeWidth={1.5} className="size-3.5" />}
          {swatches?.[option] && <span aria-hidden="true" className="size-3.5 border border-current/20" style={{ background: swatches[option] }} />}
          {option}
        </Chip>
      );
    })}
  </div>
);
