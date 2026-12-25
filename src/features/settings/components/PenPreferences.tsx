import { Choice } from '@/shared/components/controls/Choice';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { gestureActions, gestures, type PreferenceSectionProps } from '@/features/settings/data/preferences';

export const PenPreferences = ({ value, onChange }: PreferenceSectionProps) => <>
  <SwitchRow label="Draw with the pen only" checked={value.penOnly} onChange={(penOnly) => { onChange({ penOnly }); }} />
  <SwitchRow label="Show brush outline" checked={value.brushOutline} onChange={(brushOutline) => { onChange({ brushOutline }); }} />
  <h3 className="caption mt-5 mb-1">Gestures</h3>
  {gestures.map((gesture) => (
    <div key={gesture} className="grid min-h-9 grid-cols-[1fr_160px] items-center border-b border-rule">
      <span className="text-ink-2">{gesture}</span>
      <Choice plain label={gesture} options={gestureActions} value={value.gestures[gesture]}
        onChange={(action) => { onChange({ gestures: { ...value.gestures, [gesture]: action } }); }} />
    </div>
  ))}
</>;
