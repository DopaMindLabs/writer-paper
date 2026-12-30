import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { ChevronRight, ChevronUp, Minus, Plus } from '@dopamindlabs/writer-ui/icons';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Icon } from '@dopamindlabs/writer-ui/Icon';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { allTools, configurableTools } from '@/editor/tools';
import type { PreferenceSectionProps } from '@/features/settings/data/preferences';
import { HandSetting } from './HandSetting';
import { SettingGroup } from './SettingGroup';
import { SettingRow } from './SettingRow';

export interface ButtonSettingsProps extends PreferenceSectionProps {
  onLayouts: () => void;
}

/** The bar keeps at least one tool. Settings itself can never be hidden. */
export const ButtonSettings = ({ value, onChange, onLayouts }: ButtonSettingsProps) => {
  const { tools } = value;
  const spare = configurableTools.filter((id) => !tools.includes(id));
  const row = (id: (typeof configurableTools)[number], action: 'add' | 'remove') => {
    const { icon, label } = allTools[id];
    const index = tools.indexOf(id);
    return (
      <li key={id} className="flex min-h-[max(34px,var(--hit))] items-center gap-2 text-ink">
        <Icon icon={icon} size="md" />
        <span className="flex-1">{label}</span>
        {action === 'remove' && index > 0 && (
          <IconButton variant="tool" icon={ChevronUp} label={`Move ${label} earlier`} onClick={() => {
            onChange({ tools: tools.with(index - 1, id).with(index, tools[index - 1]) });
          }} />
        )}
        {action === 'add'
          ? <IconButton variant="tool" icon={Plus} label={`Add ${label}`} onClick={() => { onChange({ tools: [...tools, id] }); }} />
          : <IconButton variant="tool" icon={Minus} label={`Remove ${label}`} disabled={tools.length === 1} className="disabled:opacity-40"
              onClick={() => { onChange({ tools: tools.filter((tool) => tool !== id) }); }} />}
      </li>
    );
  };
  return <>
    <div className="setting-group pt-2">
      <SettingRow label="Layout">
        <ButtonBase onClick={onLayouts} aria-label={`Layout, ${value.layout}`}
          className="flex min-h-[var(--hit)] items-center gap-1.5">
          {value.layout}<Icon icon={ChevronRight} className="text-ink-3" />
        </ButtonBase>
      </SettingRow>
      <HandSetting value={value} onChange={onChange} />
      <SwitchRow label="Hide while drawing" checked={value.hideWhileDrawing} onChange={(hideWhileDrawing) => { onChange({ hideWhileDrawing }); }} />
    </div>
    <div className="grid sm:grid-cols-2 sm:gap-10">
      <SettingGroup title="On the bar"><ul>{tools.map((id) => row(id, 'remove'))}</ul></SettingGroup>
      <SettingGroup title="Not in use"><ul>{spare.map((id) => row(id, 'add'))}</ul></SettingGroup>
    </div>
  </>;
};
