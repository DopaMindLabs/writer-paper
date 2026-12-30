import { TextField, type TextFieldProps } from '@dopamindlabs/writer-ui/TextField';
import { cn } from '@dopamindlabs/writer-ui/cn';

export interface FieldProps extends Omit<TextFieldProps, 'variant' | 'onChange' | 'onValueChange'> {
  label: string;
  unit?: string;
  onChange: (value: string) => void;
}

/** A label above a single underline. Never add a second line under it. */
export const Field = ({ label, unit, onChange, className, ...props }: FieldProps) => (
  <label className={cn('block', className)}>
    <span className="caption mb-0.5 block">{label}</span>
    <span className="flex items-center border-b border-rule">
      <TextField
        variant="bare"
        className="h-[var(--hit)] min-w-0"
        onValueChange={onChange}
        {...props}
      />
      {unit && <span className="caption">{unit}</span>}
    </span>
  </label>
);
