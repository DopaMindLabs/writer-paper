export interface UprightSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** size: thin to thick. fade: solid to clear. */
  kind: 'size' | 'fade';
}

/** The dot above the track shows the current value. */
export const UprightSlider = ({ label, value, onChange, kind }: UprightSliderProps) => {
  const unit = kind === 'size' ? ' px' : '%';
  const top = `calc(3px + (100% - 6px) * ${1 - value / 100})`;
  const dot = kind === 'size' ? 2 + (value / 100) * 7 : 8;
  return (
    <div className="flex w-4 flex-col items-center">
      <span className="grid h-5 place-items-center" aria-hidden="true">
        <span
          className="rounded-full bg-ink"
          style={{ width: dot, height: dot, opacity: kind === 'fade' ? Math.max(0.1, value / 100) : 1 }}
        />
      </span>
      <span className="relative flex h-[var(--track-height,56px)] w-4 justify-center">
        {kind === 'size' ? (
          <span className="absolute inset-y-0 w-2 bg-rule [clip-path:polygon(0_0,100%_0,56%_100%,44%_100%)]">
            <span className="absolute inset-x-0 bottom-0 bg-ink" style={{ top }} />
          </span>
        ) : (
          <span className="absolute inset-y-0 w-1.5 bg-linear-to-t from-transparent to-ink" />
        )}
        <input
          type="range"
          className="upright relative flex-none"
          aria-label={label}
          aria-orientation="vertical"
          aria-valuetext={`${value}${unit}`}
          title={`${label}, ${value}${unit}`}
          value={value}
          min={1} step={kind === 'size' ? 0.5 : 1}
          onChange={(event) => { onChange(event.currentTarget.valueAsNumber); }}
        />
      </span>
    </div>
  );
};
