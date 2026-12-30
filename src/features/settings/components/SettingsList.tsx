import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { ChevronRight } from '@dopamindlabs/writer-ui/icons';
import { Icon } from '@dopamindlabs/writer-ui/Icon';
import { SettingGroup } from './SettingGroup';

export interface SettingsListProps<T extends string> {
  items: readonly T[];
  onOpen: (item: T) => void;
}

export const SettingsList = <T extends string>({ items, onOpen }: SettingsListProps<T>) => (
  <SettingGroup title="Drawing">
    {items.map((item) => (
      <ButtonBase key={item} className="setting-row" onClick={() => { onOpen(item); }}>
        <span className="flex-1">{item}</span>
        <Icon icon={ChevronRight} className="size-[var(--glyph)] text-ink-3" />
      </ButtonBase>
    ))}
  </SettingGroup>
);
