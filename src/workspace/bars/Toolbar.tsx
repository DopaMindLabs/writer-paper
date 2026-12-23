import { Fragment, type KeyboardEvent } from 'react';
import { Fingerprint, Pipette, PencilRuler, Pen, Layers, Redo2, Undo2 } from 'lucide-react';
import { SizeButton, type SizeButtonProps } from './SizeButton';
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
  /** One column for tablets, with optional labels. */
  upright?: boolean;
  labelled?: boolean;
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

function swatch({ colour, colourOpen, onColour, labelled }: Pick<ToolbarProps,'colour'|'colourOpen'|'onColour'|'labelled'>) {
  return (
      <button type="button" aria-label="Colour" title={`Colour, ${colour}`} aria-expanded={colourOpen} onClick={onColour}
        className={cn('flex size-[var(--hit)] flex-none flex-col items-center justify-center gap-0.5 text-xs',
          labelled && 'w-full', colourOpen && 'bg-ink text-paper')}>
        <span className="size-[var(--glyph)] border border-current/20" style={{ background: colour }} />
        {labelled && 'Colour'}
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

function inkControls({hideColour,size,minimal,colour,colourOpen,onColour,labelled}:ToolbarProps) {
  return <>
    {(!hideColour || size) && !minimal && <span className="divider" />}
    {!hideColour && swatch({colour,colourOpen,onColour,labelled})}
    {size && <SizeButton {...size} labelled={labelled}/>}
  </>;
}

function toolButtons(props:ToolbarProps) {
  const {tools=standardTools,tool,onTool,labelled,minimal,activePanel,painting}=props;
  const selected=activePanel || painting?.picking || painting?.smudging ? undefined : tool;
  return tools.map(id=>{
    const entry = minimal && id==='brush' ? {icon:Pen,label:'Pen'} : allTools[id];
    return <Fragment key={id}>
      <IconButton {...entry} pressed={selected===id} onClick={()=>onTool(id)}
        caption={labelled ? (id==='hand'?'Move':entry.label) : undefined}/>
      {painting && id==='brush' && <IconButton label="Smudge" icon={Fingerprint}
        pressed={!activePanel && !painting.picking && painting.smudging} onClick={painting.onSmudge}/>}
      {painting && id==='fill' && <IconButton label="Pick colour" icon={Pipette}
        pressed={painting.picking} onClick={painting.onPick}/>}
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
      {onMore && <IconButton icon={PencilRuler} label="More tools" onClick={onMore} />}
      {inkControls(props)}
      {onLayers && <IconButton icon={Layers} label="Layers" onClick={onLayers} />}
      {!hideHistory && <>
        {!minimal && <span className="divider" />}
        <IconButton icon={Undo2} label="Undo" disabled={!canUndo} onClick={onUndo} className="disabled:opacity-40" />
        {!minimal && <IconButton icon={Redo2} label="Redo" disabled={!canRedo} onClick={onRedo} className="disabled:opacity-40" />}
      </>}
    </div>
  );
};
