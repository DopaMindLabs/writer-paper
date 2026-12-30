import type { ReactNode } from 'react';
import { ArrowLeft } from '@dopamindlabs/writer-ui/icons';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { TextField } from '@dopamindlabs/writer-ui/TextField';
import { actions, topActions, type TopAction } from '@/editor/topActions';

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
    <IconButton variant="tool" icon={ArrowLeft} label="Gallery" onClick={onBack} />
    {!minimal && (onTitle
      ? <TextField variant="bare" className="title ml-1.5 min-h-[var(--hit)] w-auto min-w-0 truncate text-[15px] [field-sizing:content]"
          aria-label="Canvas title" value={title} maxLength={80} placeholder="Untitled" onValueChange={onTitle} />
      : <h1 className="title ml-1.5 truncate text-[15px]">{title}</h1>)}
    <span className="grow" />
    {notice}
    {show.map((id) => (
      <span key={id} className="contents">
        {id === 'fullScreen' && <span className="divider" />}
        <IconButton variant="tool"
          {...actions[id]}
          aria-expanded={id==='export' || id==='fullScreen' ? undefined : open === id}
          aria-haspopup={id==='fullScreen'?undefined:'dialog'}
          active={id === 'export' || id === 'fullScreen' ? undefined : open === id}
          onClick={() => { onAction(id); }}
        />
      </span>
    ))}
  </header>
);
