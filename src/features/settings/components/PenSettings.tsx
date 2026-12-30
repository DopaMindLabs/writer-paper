import { Choice } from '@/shared/components/controls/Choice';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { gestureActions, type PaperPreferences, type PreferenceSectionProps } from '@/features/settings/data/preferences';
import { SettingGroup } from './SettingGroup';
import { SettingRow } from './SettingRow';

type Gesture = keyof PaperPreferences['gestures'];
const pen = ['Pen double tap', 'Pen button'] as const satisfies readonly Gesture[];
const touch = ['Two-finger tap', 'Three-finger tap', 'Touch and hold'] as const satisfies readonly Gesture[];

export const PenSettings = ({ value, onChange }: PreferenceSectionProps) => {
  const row = (gesture: Gesture) => (
    <SettingRow key={gesture} label={gesture}>
      <Choice plain label={gesture} options={gestureActions} value={value.gestures[gesture]} className="w-[168px] max-sm:w-[136px]"
        onChange={(action) => { onChange({ gestures: { ...value.gestures, [gesture]: action } }); }} />
    </SettingRow>
  );
  return <>
    <SettingGroup title="Pen">
      <SwitchRow label="Draw with the pen only" checked={value.penOnly} onChange={(penOnly) => { onChange({ penOnly }); }} />
      <SwitchRow label="Show brush outline" checked={value.brushOutline} onChange={(brushOutline) => { onChange({ brushOutline }); }} />
      {pen.map(row)}
    </SettingGroup>
    <SettingGroup title="Touch">{touch.map(row)}</SettingGroup>
  </>;
};
