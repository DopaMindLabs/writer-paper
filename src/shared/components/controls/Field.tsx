import type { InputHTMLAttributes } from 'react';
import { Input } from '@dopamindlabs/writer-ui/input';
import { cn } from '@dopamindlabs/writer-ui/cn';

export interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  unit?: string;
  onChange: (value: string) => void;
}

/** A label above a single underline. Never add a second line under it. */
export const Field = ({ label, unit, onChange, className, ...props }: FieldProps) => (
  <label className={cn('block', className)}>
    <span className="caption mb-0.5 block">{label}</span>
    <span className="flex items-center border-b border-rule">
      <Input
        className="h-[var(--hit)] min-w-0 border-0 bg-transparent px-0"
        onChange={(event) => { onChange(event.currentTarget.value); }}
        {...props}
      />
      {unit && <span className="caption">{unit}</span>}
    </span>
  </label>
);
