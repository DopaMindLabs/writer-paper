import {
  Blocks, Clapperboard, Copy, FlipVertical2, Focus, ImagePlus, LayoutTemplate, Move, Pencil, Proportions, Search,
  Settings, Share, Tag, X,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { IconButton } from '../controls/IconButton';
import { Menu, type MenuEntry } from '../controls/Menu';

const everything: readonly (readonly MenuEntry[])[] = [
  [
    { icon: Pencil, label: 'Rename' }, { icon: Copy, label: 'Duplicate' }, { icon: Tag, label: 'Tags' },
    { icon: Proportions, label: 'Canvas size' },
  ],
  [
    { icon: ImagePlus, label: 'Add picture' }, { icon: Blocks, label: 'Elements' },
    { icon: FlipVertical2, label: 'Flip view' }, { icon: Clapperboard, label: 'Time-lapse' },
    { icon: Share, label: 'Export' },
  ],
  [
    { icon: Focus, label: 'Focus' }, { icon: LayoutTemplate, label: 'Layouts' }, { icon: Move, label: 'Arrange buttons' },
    { icon: Settings, label: 'Preferences' },
  ],
];

export interface MoreMenuProps {
  onSelect: (label: string) => void;
  /** Labels with a button elsewhere on screen, such as Export in the top bar. */
  groups?: readonly (readonly MenuEntry[])[];
  onClose?: () => void;
  extra?: readonly MenuEntry[];
  hide?: readonly string[];
  className?: string;
}

/** The box on top finds a tool by name. Preferences is always here, whatever else is hidden. */
export const MoreMenu = ({ onSelect, hide = [], extra = [], groups:source=everything, onClose, className }: MoreMenuProps) => {
  const [query, search] = useState('');
  const wanted = query.trim().toLowerCase();
  const groups = [...source,extra].map((group) => group.filter(({ label }) => (
    !hide.includes(label) && label.toLowerCase().includes(wanted)
  )));
  return (
    <div className={cn('flex flex-col bg-paper', className)}>
      <div className="flex items-center gap-2.5 border-b border-rule px-3.5 py-1.5">
        <Search aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
        <input type="search" aria-label="Find a tool" placeholder="Search" value={query}
          className="h-[max(28px,var(--hit))] min-w-0 flex-1 placeholder:text-ink-3"
          onChange={(event) => { search(event.currentTarget.value); }} />
        {onClose && <IconButton label="Close" icon={X} onClick={onClose}/>}
      </div>
      {groups.some((group) => group.length)
        ? <Menu label="More" groups={groups} onSelect={onSelect} className="overflow-y-auto" />
        : <p role="status" className="caption p-3.5">Nothing called “{query.trim()}”.</p>}
    </div>
  );
};
