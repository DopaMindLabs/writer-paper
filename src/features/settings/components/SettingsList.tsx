import { ChevronRight } from '@dopamindlabs/writer-ui/icons';
import { SettingGroup } from './SettingGroup';

export interface SettingsListProps<T extends string> {
  items: readonly T[];
  onOpen: (item: T) => void;
}

export const SettingsList = <T extends string>({ items, onOpen }: SettingsListProps<T>) => (
  <SettingGroup title="Drawing">
    {items.map((item) => (
      <button key={item} type="button" className="setting-row" onClick={() => { onOpen(item); }}>
        <span className="flex-1">{item}</span>
        <ChevronRight aria-hidden="true" strokeWidth={1.5} className="size-[var(--glyph)] text-ink-3" />
      </button>
    ))}
  </SettingGroup>
);
