import { LayoutTemplate, Minimize } from 'lucide-react';
import { IconButton } from '../workspace/controls/IconButton';
import { SizeBar } from '../workspace/bars/SizeBar';
import { Toolbar } from '../workspace/bars/Toolbar';
import { ZoomBar } from '../workspace/bars/ZoomBar';
import { allTools, type ToolId } from './tools';
import { fit, type Workspace } from './useWorkspace';

const tools = (w:Workspace):readonly ToolId[] => {
  if (w.focus) return (['brush','eraser','select'] as const).filter(key => w.focus?.tools.includes(allTools[key].label));
  if (w.device==='phone') return ['brush','eraser'];
  const list=w.prefs.tools.filter(id=>id!=='layers' && id!=='hand');
  return w.device==='tablet' ? [...list,'hand'] : list;
};

const toolbar = (w:Workspace) => {
  const tablet=w.device==='tablet';
  const phone=w.device==='phone';
  const layers=w.focus ? w.focus.tools.includes('Layers') : phone;
  return <Toolbar tools={tools(w)} tool={w.settings.tool} onTool={w.tool}
      upright={tablet} labelled={tablet} className="tool-list"
      colour={w.settings.ink.colour} onColour={()=>w.open('colour')} colourOpen={w.panel==='colour'}
      hideColour={w.focus ? !w.focus.tools.includes('Colour') : false}
      onMore={phone && !w.focus ? ()=>w.open('tools') : undefined}
      onLayers={layers ? ()=>w.open('layers') : undefined}
      onFinger={tablet && !w.focus ? ()=>w.preferences({penOnly:!w.prefs.penOnly}) : undefined}
      finger={!w.prefs.penOnly} hideHistory={w.focus ? !w.focus.tools.includes('Undo') : false}
      canUndo={w.editor.canUndo} canRedo={w.editor.canRedo}
      onUndo={()=>w.editor.undo()} onRedo={()=>w.editor.redo()}/>;
};

export const CanvasBars = ({w}:{readonly w:Workspace}) => {
  if (w.full) return <IconButton icon={Minimize} label="Exit full screen" onClick={()=>w.expand(false)} className="exit-screen"/>;
  if (w.props.item.welcome && !w.focus) return null;
  const tablet=w.device==='tablet';
  return <aside className="instruments-dock" style={{visibility:w.painting && w.prefs.hideWhileDrawing?'hidden':'visible'}}>
    {toolbar(w)}
    <SizeBar className="pen-values" size={w.tip.width} opacity={Math.round(w.tip.opacity*100)}
      onSize={width=>w.resize({width})} onOpacity={value=>w.resize({opacity:value/100})}/>
    {tablet && w.starting && !w.flipbook && !w.focus &&
      <IconButton label="Starters" caption="Starters" icon={LayoutTemplate} onClick={()=>w.open('starters')}/>}
    {w.device==='desktop' && !w.focus &&
      <ZoomBar className="zoom-tools" zoom={w.view.zoom} onZoom={w.zoom} onFit={()=>w.move(fit)}/>}
  </aside>;
};
