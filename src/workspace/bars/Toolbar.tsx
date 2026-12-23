import type { KeyboardEvent } from 'react';
import { Ellipsis, Fingerprint, Layers, Redo2, Undo2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from '../controls/IconButton';
import { allTools, standardTools, type ToolId } from '../tools';

export interface ToolbarProps {
  tools?: readonly ToolId[];
  tool: ToolId;
  onTool: (tool: ToolId) => void;
  colour: string;
  colourOpen?: boolean;
  hideColour?: boolean;
  hideHistory?: boolean;
  onMore?: () => void;
  onLayers?: () => void;
  onColour: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo: () => void;
  onRedo: () => void;
  /** One column for tablets, with optional labels and a finger drawing switch. */
  upright?: boolean;
  labelled?: boolean;
  finger?: boolean;
  onFinger?: () => void;
  className?: string;
}

function swatch({ colour, colourOpen, onColour, labelled }: Pick<ToolbarProps,'colour'|'colourOpen'|'onColour'|'labelled'>) {
  return <>
      <span className="divider" />
      <button type="button" aria-label="Colour" title={`Colour, ${colour}`} aria-expanded={colourOpen} onClick={onColour}
        className={cn('flex size-[var(--hit)] flex-none flex-col items-center justify-center gap-0.5 text-xs',
          labelled && 'w-full', colourOpen && 'bg-ink text-paper')}>
        <span className="size-[var(--glyph)] border border-current/20" style={{ background: colour }} />
        {labelled && 'Colour'}
      </button>
    </>;
}

function move(event: KeyboardEvent<HTMLDivElement>) {
  const items = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled')];
  const i = items.findIndex(item => item === event.target);
  if (i < 0) return;
  const keys: Record<string,number> = {
    ArrowRight:i+1, ArrowDown:i+1, ArrowLeft:i-1, ArrowUp:i-1, Home:0, End:items.length-1,
  };
  if (!Object.hasOwn(keys,event.key)) return;
  event.preventDefault();
  items[(keys[event.key]+items.length)%items.length].focus();
}

export const Toolbar = ({
  tools = standardTools, tool, onTool, colour, colourOpen = false, onColour, onMore, onLayers,
  hideColour, hideHistory, canUndo = false, canRedo = false, onUndo, onRedo, upright, labelled, finger, onFinger, className,
}: ToolbarProps) => (
  <div role="group" aria-label="Drawing tools" onKeyDown={move} data-upright={upright || undefined} className={cn('bar', className)}>
    {tools.map((id) => (
      <IconButton key={id} {...allTools[id]} pressed={tool === id} onClick={() => { onTool(id); }}
        caption={labelled ? (id === 'hand' ? 'Move' : allTools[id].label) : undefined} />
    ))}
    {onMore && <IconButton icon={Ellipsis} label="More tools" onClick={onMore} />}
    {!hideColour && swatch({colour,colourOpen,onColour,labelled})}
    {onFinger && <IconButton icon={Fingerprint} label="Finger drawing" caption={labelled ? 'Finger' : undefined}
      pressed={finger} onClick={onFinger} />}
    {onLayers && <IconButton icon={Layers} label="Layers" onClick={onLayers} />}
    {!hideHistory && <>
      <span className="divider" />
      <IconButton icon={Undo2} label="Undo" disabled={!canUndo} onClick={onUndo} className="disabled:opacity-40" />
      <IconButton icon={Redo2} label="Redo" disabled={!canRedo} onClick={onRedo} className="disabled:opacity-40" />
    </>}
  </div>
);
