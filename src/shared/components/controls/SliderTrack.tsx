/** part: how far along the value is, from 0 to 1. */
export const SliderTrack = ({ part, kind }: { part: number; kind: 'line' | 'taper' | 'middle' }) => {
  const end = `calc(var(--thumb) / 2 + (100% - var(--thumb)) * ${part})`;
  if (kind === 'taper') return (
    <span className="absolute inset-0 my-auto h-[18px] bg-rule [clip-path:polygon(0_45%,100%_0,100%_100%,0_55%)]">
      <span className="absolute inset-y-0 left-0 bg-ink" style={{ width: end }} />
    </span>
  );
  const from = kind === 'middle' ? 0.5 : 0;
  return (
    <span className="absolute inset-0 my-auto h-[3px]">
      <span className="absolute inset-x-0 top-px h-px bg-ink-3" />
      {kind === 'middle' && <span className="absolute -top-[3px] left-1/2 h-[9px] w-px bg-ink-3" />}
      <span
        className="absolute inset-y-0 bg-ink"
        style={{ left: `${Math.min(from, part) * 100}%`, width: `${Math.abs(part - from) * 100}%` }}
      />
    </span>
  );
};
