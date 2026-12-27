import { Chips } from '@/shared/components/controls/Chips';
import { PaperPicker } from '@/shared/components/controls/PaperPicker';
import { Slider } from '@/shared/components/controls/Slider';
import { Swatch } from '@dopamindlabs/writer-ui/Swatch';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { openings, type PreferenceSectionProps } from '@/features/settings/data/preferences';

const lines = [['#b4bcc6', 'Grey lines'], ['#8fb0dc', 'Blue lines'], ['#93c4a4', 'Green lines'], ['#eba79d', 'Red lines']] as const;

export const CanvasPreferences = ({ value: { paper, opensWith }, onChange }: PreferenceSectionProps) => {
  const blank = paper.style === 'blank';
  const set = (fields: Partial<typeof paper>) => { onChange({ paper: { ...paper, ...fields } }); };
  const mm = Math.round((paper.spacing * 25.4) / 48) / 2;
  return (
    <div className="flex flex-col gap-3">
      <h3 className="caption">Paper for new canvases</h3>
      <PaperPicker value={paper.style} onChange={(style) => { set({ style }); }} />
      <div className="grid grid-cols-2 gap-6">
        <Slider label="Spacing" min={2} max={20} step={0.5} value={mm} format={(n) => `${n} mm`} disabled={blank}
          onChange={(next) => { set({ spacing: (next * 96) / 25.4 }); }} />
        <Slider label="Strength" value={Math.round(paper.strength * 100)} format={(n) => `${n}%`} disabled={blank}
          onChange={(next) => { set({ strength: next / 100 }); }} />
      </div>
      <div role="group" aria-label="Line colour" className="flex items-center gap-2.5">
        <span className="flex-1 text-ink-2">Line colour</span>
        {lines.map(([colour, label]) => (
          <Swatch key={colour} {...{ colour, label }} disabled={blank} selected={colour === paper.colour} onSelect={() => { set({ colour }); }} />
        ))}
      </div>
      <div>
        <SwitchRow label="Scale with the canvas" checked={paper.scale} disabled={blank} onChange={(scale) => { set({ scale }); }} />
        <SwitchRow label="Snap to the lines" checked={paper.snap} disabled={blank} onChange={(snap) => { set({ snap }); }} />
        <SwitchRow label="Show in exports" checked={paper.includeInExport} disabled={blank}
          onChange={(includeInExport) => { set({ includeInExport }); }} />
      </div>
      <h3 className="caption border-t border-rule pt-4">New canvas opens with</h3>
      <Chips label="New canvas opens with" options={openings} value={opensWith} onChange={(next) => { onChange({ opensWith: next }); }} />
    </div>
  );
};
