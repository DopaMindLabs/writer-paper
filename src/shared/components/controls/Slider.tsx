import { cn } from '@dopamindlabs/writer-ui/cn';
import { SliderTrack } from './SliderTrack';

export interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Text shown and announced for the value. */
  format?: (value: number) => string;
  /** taper: thin to thick, for sizes. middle: fills from the centre, for plus or minus. */
  kind?: 'line' | 'taper' | 'middle';
  /** Hides the visible text. The control keeps its name. */
  bare?: boolean;
  disabled?: boolean;
  className?: string;
}

export const Slider = ({
  label, value, onChange, min = 0, max = 100, step = 1, format = String,
  kind = 'line', bare = false, disabled = false, className,
}: SliderProps) => (
  <label className={cn('block', disabled && 'opacity-40', className)}>
    {!bare && (
      <span className="caption mb-1 flex justify-between" aria-hidden="true">
        <span className="text-ink-2">{label}</span>
        <span className="text-ink tabular-nums">{format(value)}</span>
      </span>
    )}
    <span className="relative block">
      <SliderTrack part={(value - min) / (max - min)} kind={kind} />
      <input
        type="range"
        className="relative"
        aria-label={label}
        aria-valuetext={format(value)}
        {...{ min, max, step, value, disabled }}
        onChange={(event) => { onChange(event.currentTarget.valueAsNumber); }}
      />
    </span>
  </label>
);
