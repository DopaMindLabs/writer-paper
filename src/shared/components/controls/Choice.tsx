import { Select } from '@dopamindlabs/writer-ui/Select';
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
  <Select
    aria-label={label}
    disabled={disabled}
    value={value}
    options={options.map(option => ({ value: option, label: option }))}
    onChange={({ currentTarget }) => {
      if (currentTarget.selectedIndex >= 0) onChange(options[currentTarget.selectedIndex]);
    }}
    className={cn('[&_select]:h-[var(--hit)] [&_select]:py-0', plain && 'border-transparent', className)}
  />
);
