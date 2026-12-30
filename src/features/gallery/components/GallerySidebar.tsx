import { Blocks, Folder, FolderPlus, Image, Plus, Settings, Tag } from '@dopamindlabs/writer-ui/icons';
import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { Icon, type IconSource } from '@dopamindlabs/writer-ui/Icon';
import type { ReactNode } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { SearchBox } from '@/shared/components/controls/SearchBox';
import { Action } from '@/shared/components/controls/Action';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';

export interface SidebarItem { name: string; count: number }

export interface GallerySidebarProps {
  albums: readonly SidebarItem[];
  tags: readonly SidebarItem[];
  canvases: number;
  elements?: number;
  canOrganise?:boolean;
  current: string;
  onOpen: (name: string) => void;
  query: string;
  onQuery: (query: string) => void;
  onAction: (action: 'New canvas' | 'New album' | 'New tag' | 'Settings') => void;
  /** Takes the place of albums and tags while searching. */
  filters?: ReactNode;
  extra?: ReactNode;
}

/** The search box works right here. Results replace the canvases beside it, never a pop-up. */
export const GallerySidebar = (props: GallerySidebarProps) => {
  const { albums, tags, canvases, elements, current, onOpen, query, onQuery, onAction, filters } = props;
  const list = (icon: IconSource, items: readonly SidebarItem[]) => items.map(({ name, count }) => (
    <ButtonBase
      key={name}
      aria-current={name === current || undefined}
      onClick={() => onOpen(name)}
      className={cn('list-row flex min-h-[max(32px,var(--hit))] w-full items-center gap-2.5 px-5 text-left text-ink-2',
        name === current && 'chosen-row')}
    >
      <Icon icon={icon} />
      <span className="min-w-0 flex-1 truncate">{name}</span>{' '}
      <span className="caption">{count}</span>
    </ButtonBase>
  ));
  return (
    <nav aria-label="Gallery" className="flex h-full w-56 flex-col border-r border-rule bg-paper-2">
      <p className="title px-5 pt-5 pb-4 text-2xl leading-8">Paper</p>
      <SearchBox className="mx-5 mb-2" value={query} onChange={onQuery}/>
      <Action kind="primary" className="mx-5 mb-4 flex-none" onClick={() => { onAction('New canvas'); }}><Plus className="size-3.5" />New canvas</Action>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {query && filters ? filters : <>
          {list(Image, [{ name: 'All canvases', count: canvases }])}
          {elements !== undefined && list(Blocks, [{ name: 'Elements', count: elements }])}
          <h2 className="caption flex items-center justify-between pt-4 pr-3 pl-5">Albums
            <IconButton variant="tool" icon={FolderPlus} disabled={props.canOrganise===false} label="New album" onClick={() => { onAction('New album'); }} /></h2>
          {list(Folder, albums)}
          <h2 className="caption flex items-center justify-between pt-4 pr-3 pl-5">Tags
            <IconButton variant="tool" icon={Plus} disabled={props.canOrganise===false} label="New tag" onClick={() => { onAction('New tag'); }} /></h2>
          {list(Tag, tags)}
        </>}
      </div>
      <div className="flex items-center justify-between pr-3"><IconButton variant="tool" icon={Settings} label="Settings" onClick={() => { onAction('Settings'); }} className="m-3" />{props.extra}</div>
    </nav>
  );
};
