import { Chips } from '@/shared/components/controls/Chips';
import { PaperPicker } from '@/shared/components/controls/PaperPicker';
import { Swatch } from '@dopamindlabs/writer-ui/Swatch';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { openings, type PreferenceSectionProps } from '@/features/settings/data/preferences';
import { SettingGroup } from './SettingGroup';
import { SettingRow } from './SettingRow';
import { SettingSlider } from './SettingSlider';

const lines = [['#b4bcc6', 'Grey lines'], ['#8fb0dc', 'Blue lines'], ['#93c4a4', 'Green lines'], ['#eba79d', 'Red lines']] as const;

export const CanvasSettings = ({ value: { paper, opensWith }, onChange }: PreferenceSectionProps) => {
  const blank = paper.style === 'blank';
  const set = (fields: Partial<typeof paper>) => { onChange({ paper: { ...paper, ...fields } }); };
  const mm = Math.round((paper.spacing * 25.4) / 48) / 2;
  return <>
    <SettingGroup title="Paper for new canvases">
      <PaperPicker value={paper.style} onChange={(style) => { set({ style }); }} className="mt-2 mb-3 max-w-[650px] gap-4 max-sm:gap-2 [&_button>span]:h-[clamp(68px,10vw,102px)]" />
      <SettingSlider label="Spacing" min={2} max={20} step={0.5} value={mm} format={(n) => `${n} mm`} disabled={blank}
        onChange={(next) => { set({ spacing: (next * 96) / 25.4 }); }} />
      <SettingSlider label="Strength" value={Math.round(paper.strength * 100)} format={(n) => `${n}%`} disabled={blank}
        onChange={(next) => { set({ strength: next / 100 }); }} />
      <SettingRow label="Line colour" disabled={blank}>
        <span role="group" aria-label="Line colour" className="flex gap-2.5 p-[3px]">
          {lines.map(([colour, label]) => (
            <Swatch key={colour} {...{ colour, label }} disabled={blank} selected={colour === paper.colour} onSelect={() => { set({ colour }); }} />
          ))}
        </span>
      </SettingRow>
      <SwitchRow label="Scale with the canvas" checked={paper.scale} disabled={blank} onChange={(scale) => { set({ scale }); }} />
      <SwitchRow label="Snap to the lines" checked={paper.snap} disabled={blank} onChange={(snap) => { set({ snap }); }} />
      <SwitchRow label="Show in exports" checked={paper.includeInExport} disabled={blank}
        onChange={(includeInExport) => { set({ includeInExport }); }} />
    </SettingGroup>
    <SettingGroup title="New canvas opens with">
      <Chips label="New canvas opens with" options={openings} value={opensWith} onChange={(next) => { onChange({ opensWith: next }); }} className="mt-2" />
    </SettingGroup>
  </>;
};
