import { Blocks, Folder, FolderPlus, Image, Plus, Search, Settings, Tag, X, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Action } from '../controls/Action';
import { IconButton } from '../controls/IconButton';

export interface SidebarItem { name: string; count: number }

export interface GallerySidebarProps {
  albums: readonly SidebarItem[];
  tags: readonly SidebarItem[];
  canvases: number;
  elements?: number;
  current: string;
  onOpen: (name: string) => void;
  query: string;
  onQuery: (query: string) => void;
  onAction: (action: 'New canvas' | 'New album' | 'New tag' | 'Preferences') => void;
  /** Takes the place of albums and tags while searching. */
  filters?: ReactNode;
}

/** The search box works right here. Results replace the canvases beside it, never a pop-up. */
export const GallerySidebar = (props: GallerySidebarProps) => {
  const { albums, tags, canvases, elements, current, onOpen, query, onQuery, onAction, filters } = props;
  const list = (icon: LucideIcon, items: readonly SidebarItem[]) => items.map(({ name, count }) => {
    const Icon = icon;
    return (
      <button key={name} type="button" aria-current={name === current || undefined} onClick={() => { onOpen(name); }}
        className={cn('flex min-h-[max(32px,var(--hit))] w-full items-center gap-2.5 px-5 text-left text-ink-2',
          name === current && 'bg-paper font-medium text-ink shadow-[inset_1px_0_var(--color-ink)]')}>
        <Icon aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
        <span className="min-w-0 flex-1 truncate">{name}</span>{' '}<span className="caption">{count}</span>
      </button>
    );
  });
  return (
    <nav aria-label="Gallery" className="flex h-full w-56 flex-col border-r border-rule bg-paper-2">
      <p className="title px-5 pt-5 pb-4 text-2xl leading-8">Paper</p>
      <label className="mx-5 mb-2 flex h-[var(--control)] flex-none items-center gap-2 border border-rule bg-paper px-2.5 focus-within:border-ink">
        <Search aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
        <input aria-label="Search" placeholder="Search" value={query} className="min-w-0 flex-1 placeholder:text-ink-3"
          onChange={(event) => { onQuery(event.currentTarget.value); }} />
        {query && <IconButton icon={X} label="Clear search" onClick={() => { onQuery(''); }} className="-mr-2" />}
      </label>
      <Action kind="primary" className="mx-5 mb-4 flex-none" onClick={() => { onAction('New canvas'); }}><Plus className="size-3.5" />New canvas</Action>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {query && filters ? filters : <>
          {list(Image, [{ name: 'All canvases', count: canvases }])}
          {elements !== undefined && list(Blocks, [{ name: 'Elements', count: elements }])}
          <h2 className="caption flex items-center justify-between pt-4 pr-3 pl-5">Albums
            <IconButton icon={FolderPlus} label="New album" onClick={() => { onAction('New album'); }} /></h2>
          {list(Folder, albums)}
          <h2 className="caption flex items-center justify-between pt-4 pr-3 pl-5">Tags
            <IconButton icon={Plus} label="New tag" onClick={() => { onAction('New tag'); }} /></h2>
          {list(Tag, tags)}
        </>}
      </div>
      <IconButton icon={Settings} label="Preferences" onClick={() => { onAction('Preferences'); }} className="m-3" />
    </nav>
  );
};
