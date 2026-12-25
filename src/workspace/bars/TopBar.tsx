import type { ReactNode } from 'react';
import {
  ChevronLeft, Ellipsis, Expand, Layers, Ruler, Share, SlidersHorizontal,
} from 'lucide-react';
import { IconButton } from '../controls/IconButton';

export type TopAction = 'guides' | 'adjust' | 'layers' | 'fullScreen' | 'export' | 'more';
export const actions = {
  guides: { icon: Ruler, label: 'Guides' },
  adjust: { icon: SlidersHorizontal, label: 'Adjust' },
  layers: { icon: Layers, label: 'Layers' },
  fullScreen: { icon: Expand, label: 'Full screen' },
  export: { icon: Share, label: 'Export' },
  more: { icon: Ellipsis, label: 'More' },
} as const;

/** The order stays the same on every device. Phones and short layouts move additional actions into More. */
export const topActions = {
  desktop: ['guides', 'adjust', 'layers', 'fullScreen', 'export', 'more'],
  tablet: ['guides', 'adjust', 'layers', 'fullScreen', 'export', 'more'],
  phone: ['guides', 'layers', 'more'],
} as const satisfies Record<string, readonly TopAction[]>;

export interface TopBarProps {
  title: string;
  notice?: ReactNode;
  minimal?: boolean;
  onTitle?: (value: string) => void;
  show?: readonly TopAction[];
  open?: TopAction | null;
  onBack: () => void;
  onAction: (action: TopAction) => void;
}

export const TopBar = ({ title, onTitle, notice, minimal, show = topActions.desktop, open, onBack, onAction }: TopBarProps) => (
  <header className="paper-header" data-minimal={minimal || undefined}>
    <IconButton icon={ChevronLeft} label="Gallery" onClick={onBack} />
    {!minimal && (onTitle
      ? <input className="title ml-1.5 min-w-0 truncate text-[15px] [field-sizing:content] min-h-[var(--hit)]" aria-label="Canvas title" value={title}
          maxLength={80} placeholder="Untitled" onChange={event => onTitle(event.target.value)} />
      : <h1 className="title ml-1.5 truncate text-[15px]">{title}</h1>)}
    <span className="grow" />
    {notice}
    {show.map((id) => (
      <span key={id} className="contents">
        {id === 'fullScreen' && <span className="divider" />}
        <IconButton
          {...actions[id]}
          aria-expanded={id==='export' || id==='fullScreen' ? undefined : open === id}
          aria-haspopup={id==='fullScreen'?undefined:'dialog'}
          pressed={id === 'export' || id === 'fullScreen' ? undefined : open === id}
          onClick={() => { onAction(id); }}
        />
      </span>
    ))}
  </header>
);
