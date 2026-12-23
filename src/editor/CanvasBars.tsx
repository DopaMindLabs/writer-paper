import { Ellipsis, Fingerprint, Layers, LayoutTemplate, Minimize, Redo2, Undo2 } from 'lucide-react';
import { ToolButton } from './ToolButton';
import { Range } from './Range';
import { allTools, type ToolId } from './tools';
import type { Workspace } from './useWorkspace';

function tools(w:Workspace):readonly ToolId[] {
  if (w.focus) return (['brush','eraser','select'] as const).filter(key => w.focus?.tools.includes(allTools[key].label));
  if (w.device==='phone') return ['brush','eraser'];
  return [...w.prefs.tools.filter(id=>id!=='layers' && id!=='hand'),'hand'];
}

function colour(w:Workspace) {
  const ink=w.settings.ink.colour;
  return <button aria-label="Colour" title={'Colour, '+ink} className="tool-button"
    aria-expanded={w.panel==='colour'} onClick={()=>w.open('colour')}>
    <i style={{background:ink}}/>{w.device!=='phone' && <span>Colour</span>}
  </button>;
}

function extras(w:Workspace) {
  if (w.device==='phone' || w.focus) return <>
    {!w.focus && <ToolButton icon={Ellipsis} name="More tools" onClick={()=>w.open('tools')}/>}
    {(!w.focus || w.focus.tools.includes('Layers')) && <ToolButton icon={Layers} name="Layers" onClick={()=>w.open('layers')}/>}
    {(!w.focus || w.focus.tools.includes('Undo')) && <>
      <ToolButton name="Undo" icon={Undo2} disabled={!w.editor.canUndo} onClick={()=>w.editor.undo()}/>
      <ToolButton name="Redo" icon={Redo2} disabled={!w.editor.canRedo} onClick={()=>w.editor.redo()}/>
    </>}
  </>;
  return <ToolButton name="Finger drawing" caption="Finger" icon={Fingerprint} aria-pressed={!w.prefs.penOnly}
      onClick={()=>w.preferences({penOnly:!w.prefs.penOnly})}/>;
}

function starters(w:Workspace) {
  if (w.device==='tablet' && w.starting && !w.flipbook && !w.focus) {
    return <ToolButton name="Starters" caption="Starters" icon={LayoutTemplate} onClick={()=>w.open('starters')}/>;
  }
}

export function CanvasBars({w}:{w:Workspace}) {
  if (w.full) return <ToolButton icon={Minimize} name="Exit full screen" onClick={()=>w.expand(false)} className="exit-screen"/>;
  const phone = w.device==='phone';
  const visible = !(w.painting && w.prefs.hideWhileDrawing);
  return <aside className="instruments-dock" style={{visibility:visible?'visible':'hidden'}}>
    <div role="group" aria-label="Drawing tools" className="tool-list">
      {tools(w).map(id => {
        const {icon,label}=allTools[id];
        return <ToolButton key={id} icon={icon} name={label} caption={phone?undefined:id==='hand'?'Move':label}
          aria-pressed={w.settings.tool===id} onClick={()=>w.tool(id)}/>;
      })}
      {(!w.focus || w.focus.tools.includes('Colour')) && colour(w)}
      {extras(w)}
    </div>
    <div className="pen-values" role="group" aria-label="Size and opacity">
      <Range name="Size" min={1} step={0.5} value={w.tip.width} unit=" px" set={width=>w.resize({width})}/>
      <Range name="Opacity" min={1} value={w.tip.opacity*100} unit="%" set={value=>w.resize({opacity:value/100})}/>
    </div>
    {starters(w)}
  </aside>;
}
