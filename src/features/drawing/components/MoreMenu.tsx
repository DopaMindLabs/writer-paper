import {
  Blocks, CaretsToAxisDashedVertical, Clapperboard, Copy, Focus, ImagePlus, LayoutTemplate, Move, Pencil,
  Proportions, Settings, Tags,
} from '@dopamindlabs/writer-ui/icons';
import { useState } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Menu, type MenuEntry } from '@/shared/components/controls/Menu';
import { SearchBox } from '@/shared/components/controls/SearchBox';

export const moreGroups = [
  [
    { icon: Pencil, label: 'Rename' }, { icon: Copy, label: 'Duplicate' }, { icon: Tags, label: 'Tags' },
    { icon: Proportions, label: 'Canvas size' },
  ],
  [
    { icon: ImagePlus, label: 'Add picture' }, { icon: Blocks, label: 'Elements' },
    { icon: CaretsToAxisDashedVertical, label: 'Flip view' }, { icon: Clapperboard, label: 'Time-lapse' },
  ],
  [
    { icon: Focus, label: 'Focus' }, { icon: LayoutTemplate, label: 'Layouts' }, { icon: Move, label: 'Arrange buttons' },
    { icon: Settings, label: 'Settings' },
  ],
] as const;

export interface MoreMenuProps {
  onSelect: (label: string) => void;
  shortcuts?: readonly (MenuEntry & {disabled?:boolean})[];
  extra?: readonly MenuEntry[];
  hide?: readonly string[];
  className?: string;
}

export const MoreMenu = ({ onSelect, hide = [], extra = [], shortcuts = [], className }: MoreMenuProps) => {
  const [query, search] = useState('');
  const wanted = query.trim().toLowerCase();
  const matches = ({label}:MenuEntry) => !hide.includes(label) && label.toLowerCase().includes(wanted);
  const icons = shortcuts.filter(matches);
  const groups = [...moreGroups,extra].map(group => group.filter(matches));
  return (
    <div className={cn('flex min-h-0 flex-col bg-paper', className)}>
      <SearchBox menu value={query} onChange={search}/>
      <div className="more-commands overflow-y-auto">
        {!!icons.length && <div role="group" aria-label="More tools"
          className="grid grid-cols-5 justify-items-center border-b border-rule p-2">
          {icons.map(({icon,label,disabled})=><IconButton variant="tool" key={label} icon={icon} label={label} disabled={disabled}
            onClick={()=>onSelect(label)}/>)}
        </div>}
        {groups.some(group => group.length)
          ? <Menu label="More" groups={groups} onSelect={onSelect}/>
          : !icons.length && <p role="status" className="caption p-3.5">Nothing called “{query.trim()}”.</p>}
      </div>
    </div>
  );
};
