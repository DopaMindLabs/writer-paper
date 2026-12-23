import type { ReactNode } from 'react';
import {
  Check, ChevronLeft, Ellipsis, Expand, Layers, Ruler, Share, SlidersHorizontal, TriangleAlert,
} from 'lucide-react';
import { IconButton } from '../controls/IconButton';

export type TopAction = 'guides' | 'adjust' | 'layers' | 'fullScreen' | 'export' | 'more';
const actions = {
  guides: { icon: Ruler, label: 'Guides' },
  adjust: { icon: SlidersHorizontal, label: 'Adjust' },
  layers: { icon: Layers, label: 'Layers' },
  fullScreen: { icon: Expand, label: 'Full screen' },
  export: { icon: Share, label: 'Export' },
  more: { icon: Ellipsis, label: 'More' },
} as const;

/** The order stays the same on every device. Tablets and phones leave some out. */
export const topActions = {
  desktop: ['guides', 'adjust', 'layers', 'fullScreen', 'export', 'more'],
  tablet: ['guides', 'adjust', 'layers', 'fullScreen', 'export', 'more'],
  phone: ['guides', 'more'],
} as const satisfies Record<string, readonly TopAction[]>;

export interface TopBarProps {
  title: string;
  children?: ReactNode;
  onTitle?: (value: string) => void;
  /** Leave out until the first change is stored. */
  status?: 'Saving…' | 'Saved' | 'Save failed';
  show?: readonly TopAction[];
  open?: TopAction | null;
  onBack: () => void;
  onAction: (action: TopAction) => void;
}

export const TopBar = ({ title, onTitle, status, show = topActions.desktop, open, onBack, onAction, children }: TopBarProps) => (
  <header className="paper-header flex h-[var(--header)] flex-none items-center gap-0.5 border-b border-rule bg-paper px-3">
    <IconButton icon={ChevronLeft} label="Gallery" onClick={onBack} />
    {onTitle
      ? <input className="title ml-1.5 min-w-0 truncate text-[15px] [field-sizing:content] min-h-[var(--hit)]" aria-label="Canvas title" value={title}
          maxLength={80} placeholder="Untitled" onChange={event => onTitle(event.target.value)} />
      : <h1 className="title ml-1.5 truncate text-[15px]">{title}</h1>}
    <span
      role="status"
      className={`ml-3 flex grow items-center gap-1.5 whitespace-nowrap text-xs font-medium ${
        status === 'Saved' ? 'text-[var(--saved)]' : 'text-ink-2'}`}
    >
      {status === 'Saved' && <Check aria-hidden="true" className="size-3" />}
      {status === 'Save failed' && <TriangleAlert aria-hidden="true" className="size-3" />}
      {status}
    </span>
    {children}
    {show.map((id) => (
      <span key={id} className="contents">
        {id === 'fullScreen' && <span className="divider" />}
        <IconButton
          {...actions[id]}
          pressed={id === 'export' || id === 'fullScreen' ? undefined : open === id}
          onClick={() => { onAction(id); }}
        />
      </span>
    ))}
  </header>
);
