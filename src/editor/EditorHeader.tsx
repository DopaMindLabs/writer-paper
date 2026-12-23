import { ArrowLeft, Expand, Ellipsis, Layers, Minus, Plus, Redo2, Ruler, Scan, Share, SlidersHorizontal, Undo2 } from 'lucide-react';
import { presets, title, chooseBrush } from './brushes';
import { ToolButton } from './ToolButton';
import { fit, type Workspace } from './useWorkspace';

function scale(w:Workspace) {
  const amount=Math.round(w.view.zoom*100)+'%';
  return <div role="group" aria-label="Zoom" className="zoom-tools">
    <ToolButton name="Zoom out" icon={Minus} onClick={()=>w.zoom(w.view.zoom/1.25)}/>
    <button aria-label={amount+', back to 100%'} onClick={()=>w.zoom(1)}>{amount}</button>
    <ToolButton name="Zoom in" icon={Plus} onClick={()=>w.zoom(w.view.zoom*1.25)}/>
    <ToolButton name="Fit canvas" icon={Scan} onClick={()=>w.move(fit)}/>
  </div>;
}

function painting(w:Workspace) {
  const list=[...presets,...w.doc.brushes];
  return <>
    <ToolButton name="Undo" icon={Undo2} disabled={!w.editor.canUndo} onClick={()=>w.editor.undo()}/>
    <ToolButton name="Redo" icon={Redo2} disabled={!w.editor.canRedo} onClick={()=>w.editor.redo()}/>
    <select aria-label="Brush preset" value={w.settings.ink.name}
      onChange={e=>chooseBrush(w,list[e.currentTarget.selectedIndex])}>
      {list.map((b,i)=><option key={i} value={b.name}>{title(b.name)}</option>)}
    </select>
    {scale(w)}
  </>;
}

const actions = [
  ['guides','Guides',Ruler],['adjust','Adjust',SlidersHorizontal],['layers','Layers',Layers],
  ['fullScreen','Full screen',Expand],['export','Export',Share],['more','More',Ellipsis],
] as const;
export function EditorHeader({w}:{w:Workspace}) {
  const {item,select,status}=w.props;
  const phone=w.device==='phone';
  return <header className="editor-header">
    <ToolButton name="Gallery" icon={ArrowLeft} onClick={()=>w.open('gallery')}/>
    <input aria-label="Canvas title" value={item.title} maxLength={80} placeholder="Untitled"
      onChange={e=>select({...item,title:e.currentTarget.value})}/>
    <span role="status">{status}</span>
    {!phone && painting(w)}
    <div className="editor-actions">
      {actions.filter(([id])=>!phone || id==='more' || id==='guides').map(([id,label,icon])=>
        <ToolButton key={id} icon={icon} name={label} aria-expanded={id==='fullScreen'?undefined:w.panel===id}
          caption={phone?undefined:id==='fullScreen'?'Full':label} onClick={()=>w.open(id)}/>)}
    </div>
  </header>;
}
