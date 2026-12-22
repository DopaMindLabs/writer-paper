import { Minimize } from 'lucide-react';
import { Toolbar } from './bars/Toolbar';
import { SizeBar } from './bars/SizeBar';
import { ZoomBar } from './bars/ZoomBar';
import { IconButton } from './controls/IconButton';
import { CanvasOptions } from './CanvasOptions';
import { phoneTools, allTools } from './tools';
import { fit, type Workspace } from './useWorkspace';

function instruments(w:Workspace) {
  if (w.focus) return (['brush','eraser','select'] as const).filter(id => w.focus?.tools.includes(allTools[id].label));
  return w.device==='phone' ? phoneTools : w.prefs.tools;
}

export function CanvasBars({w}:{w:Workspace}) {
  const phone = w.device === 'phone', tablet = w.device === 'tablet';
  const compact = phone || Boolean(w.focus);
  const tools = instruments(w);
  if (w.prefs.hideWhileDrawing && w.painting) return null;
  return <>
    {w.full && <IconButton icon={Minimize} label="Exit full screen" onClick={() => w.expand(false)} className="leave"/>}
    <SizeBar size={w.tip.width} opacity={Math.round(w.tip.opacity*100)} className="sizes"
      onSize={width => w.resize({width})} onOpacity={value => w.resize({opacity:value/100})}/>
    <div className="instruments-dock">
      <CanvasOptions w={w}/>
      <Toolbar tool={w.settings.tool} tools={tools} onTool={w.tool} upright={tablet}
        hideColour={w.focus ? !w.focus.tools.includes('Colour') : false}
        hideHistory={w.focus ? !w.focus.tools.includes('Undo') : false}
        colour={w.settings.ink.colour} colourOpen={w.panel==='colour'} onColour={() => w.open('colour')}
        onMore={phone && !w.focus ? () => w.open('tools') : undefined}
        onLayers={(w.focus ? w.focus.tools.includes('Layers') : phone) ? () => w.open('layers') : undefined}
        canUndo={w.editor.canUndo} canRedo={w.editor.canRedo}
        onUndo={() => w.editor.undo()} onRedo={() => w.editor.redo()}/>
    </div>
    {!compact && <ZoomBar zoom={w.view.zoom} onZoom={w.zoom} onFit={() => w.move(fit)} className="magnify"/>}
  </>;
}
