import { Chips } from '@/shared/components/controls/Chips';
import type { PreferenceSectionProps } from '@/features/settings/data/preferences';
import { SettingRow } from './SettingRow';

export const HandSetting = ({ value, onChange }: PreferenceSectionProps) => (
  <SettingRow label="Drawing hand">
    <Chips label="Drawing hand" options={['Left', 'Right'] as const} value={value.hand} onChange={(hand) => { onChange({ hand }); }} />
  </SettingRow>
);
