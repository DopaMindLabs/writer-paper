import { Fragment, type KeyboardEvent } from 'react';
import { Blend, Pipette, PencilRuler, Pen, Layers, Redo2, Undo2 } from '@dopamindlabs/writer-ui/icons';
import { SizeButton, type SizeButtonProps } from '@/features/brushes';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { allTools, standardTools, type ToolId } from '@/editor/tools';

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
  size?: SizeButtonProps;
  minimal?: boolean;
  activePanel?: boolean;
  painting?: {
    smudging:boolean;
    picking:boolean;
    onSmudge:()=>void;
    onPick:()=>void;
  };
  className?: string;
}

function swatch({ colour, colourOpen, onColour }: Pick<ToolbarProps,'colour'|'colourOpen'|'onColour'>) {
  return (
      <button type="button" aria-label="Colour" title={`Colour, ${colour}`} aria-expanded={colourOpen} onClick={onColour}
        className={cn('flex size-[var(--hit)] flex-none flex-col items-center justify-center gap-0.5 text-xs',
          colourOpen && 'bg-ink text-paper')}>
        <span className="size-[var(--glyph)] border border-current/20" style={{ background: colour }} />
      </button>
  );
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

function inkControls({hideColour,size,minimal,colour,colourOpen,onColour}:ToolbarProps) {
  return <>
    {(!hideColour || size) && !minimal && <span className="divider" />}
    {!hideColour && swatch({colour,colourOpen,onColour})}
    {size && <SizeButton {...size}/>}
  </>;
}

function toolButtons(props:ToolbarProps) {
  const {tools=standardTools,tool,onTool,minimal,activePanel,painting}=props;
  const selected=activePanel || painting?.picking || painting?.smudging ? undefined : tool;
  return tools.map(id=>{
    const entry = minimal && id==='brush' ? {icon:Pen,label:'Pen'} : allTools[id];
    return <Fragment key={id}>
      <IconButton variant="tool" {...entry} active={selected===id} onClick={()=>onTool(id)}/>
      {painting && id==='brush' && <IconButton variant="tool" label="Smudge" icon={Blend}
        active={!activePanel && !painting.picking && painting.smudging} onClick={painting.onSmudge}/>}
      {painting && id==='fill' && <IconButton variant="tool" label="Pick colour" icon={Pipette}
        active={painting.picking} onClick={painting.onPick}/>}
    </Fragment>;
  });
}

export const Toolbar = (props:ToolbarProps) => {
  const {
    onMore, onLayers,
    hideHistory, canUndo = false, canRedo = false, onUndo, onRedo, upright, minimal, className,
  }=props;
  return (
    <div data-minimal={minimal || undefined} role="group" aria-label="Drawing tools" onKeyDown={move} data-upright={upright || undefined} className={cn('bar', className)}>
      {toolButtons(props)}
      {onMore && <IconButton variant="tool" icon={PencilRuler} label="More tools" onClick={onMore} />}
      {inkControls(props)}
      {onLayers && <IconButton variant="tool" icon={Layers} label="Layers" onClick={onLayers} />}
      {!hideHistory && <>
        {!minimal && <span className="divider" />}
        <IconButton variant="tool" icon={Undo2} label="Undo" disabled={!canUndo} onClick={onUndo} className="disabled:opacity-40" />
        {!minimal && <IconButton variant="tool" icon={Redo2} label="Redo" disabled={!canRedo} onClick={onRedo} className="disabled:opacity-40" />}
      </>}
    </div>
  );
};
