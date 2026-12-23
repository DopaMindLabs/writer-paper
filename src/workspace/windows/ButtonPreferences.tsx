import { ChevronUp, Minus, Plus } from 'lucide-react';
import { Chips } from '../controls/Chips';
import { IconButton } from '../controls/IconButton';
import { Switch } from '../controls/Switch';
import { allTools, type ToolId } from '../tools';
import type { PreferenceSectionProps } from './preferences';

const ids = Object.keys(allTools) as ToolId[];

/** The bar keeps at least one tool. Preferences itself can never be hidden. */
export const ButtonPreferences = ({ value, onChange }: PreferenceSectionProps) => {
  const { tools } = value;
  const spare = ids.filter((id) => id !== 'hand' && id !== 'layers' && !tools.includes(id));
  const row = (id: ToolId, action: 'add' | 'remove') => {
    const { icon: Icon, label } = allTools[id];
    const index = tools.indexOf(id);
    return (
      <li key={id} className="flex items-center gap-2 text-ink-2">
        <Icon aria-hidden="true" strokeWidth={1.5} className="size-4" />
        <span className="flex-1">{label}</span>
        {action === 'remove' && index > 0 && (
          <IconButton icon={ChevronUp} label={`Move ${label} earlier`} onClick={() => {
            onChange({ tools: tools.with(index - 1, id).with(index, tools[index - 1]) });
          }} />
        )}
        {action === 'add'
          ? <IconButton icon={Plus} label={`Add ${label}`} onClick={() => { onChange({ tools: [...tools, id] }); }} />
          : <IconButton icon={Minus} label={`Remove ${label}`} disabled={tools.length === 1} className="disabled:opacity-40"
              onClick={() => { onChange({ tools: tools.filter((tool) => tool !== id) }); }} />}
      </li>
    );
  };
  return <>
    <div className="flex items-center justify-between">
      <span className="text-ink-2">Drawing hand</span>
      <Chips label="Drawing hand" options={['Left', 'Right'] as const} value={value.hand} onChange={(hand) => { onChange({ hand }); }} />
    </div>
    <Switch label="Hide while drawing" checked={value.hideWhileDrawing} onChange={(hideWhileDrawing) => { onChange({ hideWhileDrawing }); }} />
    <div className="mt-4 grid gap-6 sm:grid-cols-2">
      <div><h3 className="caption mb-2 border-b border-rule pb-2">On the bar</h3><ul>{tools.map((id) => row(id, 'remove'))}</ul></div>
      <div><h3 className="caption mb-2 border-b border-rule pb-2">Not in use</h3><ul>{spare.map((id) => row(id, 'add'))}</ul></div>
    </div>
  </>;
};
