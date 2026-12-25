export interface ColourChannelProps {
  label: string;
  /** Full name for screen readers. */
  name: string;
  value: number;
  max: number;
  unit?: string;
  /** CSS colours from the low end to the high end. */
  ramp: string;
  onChange: (value: number) => void;
}

export const ColourChannel = ({ label, name, value, max, unit = '', ramp, onChange }: ColourChannelProps) => (
  <label className="caption grid grid-cols-[12px_1fr_32px] items-center gap-2.5">
    <span aria-hidden="true">{label}</span>
    <span className="relative block">
      <span className="absolute inset-0 my-auto h-3.5" style={{ background: `linear-gradient(to right,${ramp})` }} />
      <input type="range" className="relative" aria-label={name} aria-valuetext={`${Math.round(value)}${unit}`} min={0} max={max}
        value={Math.round(value)} onChange={(event) => { onChange(event.currentTarget.valueAsNumber); }} />
    </span>
    <span className="text-right" aria-hidden="true">{Math.round(value)}{unit}</span>
  </label>
);
