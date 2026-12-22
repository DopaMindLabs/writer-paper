import { Ellipsis, Layers, Redo2, Undo2 } from 'lucide-react';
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
  /** One column for tablets. */
  upright?: boolean;
  className?: string;
}

export const Toolbar = ({
  tools = standardTools, tool, onTool, colour, colourOpen = false, onColour, onMore, onLayers,
  hideColour, hideHistory, canUndo = false, canRedo = false, onUndo, onRedo, upright, className,
}: ToolbarProps) => (
  <div role="group" aria-label="Drawing tools" data-upright={upright || undefined} className={cn('bar', className)}>
    {tools.map((id) => (
      <IconButton key={id} {...allTools[id]} pressed={tool === id} onClick={() => { onTool(id); }} />
    ))}
    {onMore && <IconButton icon={Ellipsis} label="More tools" onClick={onMore} />}
    <span className="divider" />
    {!hideColour && <button
      type="button"
      aria-label="Colour"
      title={`Colour, ${colour}`}
      aria-expanded={colourOpen}
      onClick={onColour}
      className={cn('grid size-[var(--hit)] flex-none place-items-center', colourOpen && 'bg-ink')}
    >
      <span className="size-[var(--glyph)] border border-ink/15" style={{ background: colour }} />
    </button>}
    {onLayers && <IconButton icon={Layers} label="Layers" onClick={onLayers} />}
    <span className="divider" />
    {!hideHistory && <><IconButton icon={Undo2} label="Undo" disabled={!canUndo} onClick={onUndo} className="disabled:opacity-40" />
    <IconButton icon={Redo2} label="Redo" disabled={!canRedo} onClick={onRedo} className="disabled:opacity-40" /></>}
  </div>
);
