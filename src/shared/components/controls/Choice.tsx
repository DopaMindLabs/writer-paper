import { ChevronDown } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';

export interface ChoiceProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** Leave out the underline where the row already has one. */
  plain?: boolean;
  disabled?: boolean;
  className?: string;
}

/** A native menu, so phones show their own picker. */
export const Choice = <T extends string>({ label, options, value, onChange, plain, disabled, className }: ChoiceProps<T>) => (
  <span className={cn('relative flex items-center', !plain && 'border-b border-rule', className)}>
    <select
      aria-label={label} disabled={disabled}
      value={value}
      onChange={(event) => {
        const next = options.find((option) => option === event.currentTarget.value);
        if (next) onChange(next);
      }}
      className="h-[var(--hit)] w-full appearance-none bg-paper pr-5 text-ink"
    >
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
    <ChevronDown aria-hidden="true" strokeWidth={1.5} className="pointer-events-none absolute right-0 size-3.5" />
  </span>
);
