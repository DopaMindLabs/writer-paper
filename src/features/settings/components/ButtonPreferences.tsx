import { ChevronUp, Minus, Plus } from '@dopamindlabs/writer-ui/icons';
import { Chips } from '@/shared/components/controls/Chips';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { allTools, configurableTools } from '@/editor/tools';
import type { PreferenceSectionProps } from '@/features/settings/data/preferences';

/** The bar keeps at least one tool. Preferences itself can never be hidden. */
export const ButtonPreferences = ({ value, onChange }: PreferenceSectionProps) => {
  const { tools } = value;
  const spare = configurableTools.filter((id) => !tools.includes(id));
  const row = (id: (typeof configurableTools)[number], action: 'add' | 'remove') => {
    const { icon: Icon, label } = allTools[id];
    const index = tools.indexOf(id);
    return (
      <li key={id} className="flex items-center gap-2 text-ink-2">
        <Icon aria-hidden="true" strokeWidth={1.5} className="size-4" />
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
    <div className="flex items-center justify-between">
      <span className="text-ink-2">Drawing hand</span>
      <Chips label="Drawing hand" options={['Left', 'Right'] as const} value={value.hand} onChange={(hand) => { onChange({ hand }); }} />
    </div>
    <SwitchRow label="Hide while drawing" checked={value.hideWhileDrawing} onChange={(hideWhileDrawing) => { onChange({ hideWhileDrawing }); }} />
    <div className="mt-4 grid gap-6 sm:grid-cols-2">
      <div><h3 className="caption mb-2 border-b border-rule pb-2">On the bar</h3><ul>{tools.map((id) => row(id, 'remove'))}</ul></div>
      <div><h3 className="caption mb-2 border-b border-rule pb-2">Not in use</h3><ul>{spare.map((id) => row(id, 'add'))}</ul></div>
    </div>
  </>;
};
