import { LayoutTemplate, Minimize } from 'lucide-react';
import { brush, palettes } from '@dopamindlabs/writer-paper/drawing';
import { IconButton } from '../workspace/controls/IconButton';
import { ColourStrip } from '../workspace/bars/ColourStrip';
import { Toolbar } from '../workspace/bars/Toolbar';
import { ZoomBar } from '../workspace/bars/ZoomBar';
import { allTools, type ToolId } from './tools';
import { fit, type Workspace } from './useWorkspace';

const tools = (w:Workspace):readonly ToolId[] => {
  if (w.focus) return (['brush','eraser','select'] as const).filter(key => w.focus?.tools.includes(allTools[key].label));
  if (w.minimal || w.device==='phone') return ['brush','eraser'];
  return w.device==='tablet' ? [...w.barTools,'hand'] : w.barTools;
};

const sizeButton = (w:Workspace) => {
  if (w.minimal || (w.focus && !w.focus.tools.includes('Size'))) return;
  return {width:w.tip.width,open:w.panel==='size',onClick:()=>w.open('size'),
    disabled:['select','hand','fill','text'].includes(w.settings.tool)};
};

const paintingTools = (w:Workspace) => {
  if (w.layout!=='Painting' || w.device!=='desktop') return;
  return {
    smudging:w.settings.tool==='brush' && w.settings.ink.tip==='smudge',
    picking:w.picking,
    onSmudge:()=>{
      w.dropper(false);
      w.select([]);
      w.set({tool:'brush',ink:brush('smudge',{colour:w.settings.ink.colour})});
      w.close();
    },
    onPick:()=>{w.dropper(!w.picking);w.close();},
  };
};

const toolbar = (w:Workspace) => {
  const painting=paintingTools(w);
  const tablet=w.device==='tablet';
  const menu=w.device==='phone' && !w.focus && !w.minimal;
  return <Toolbar tools={tools(w)} tool={w.settings.tool} onTool={w.tool}
      painting={painting} upright={w.upright} labelled={tablet && !w.minimal} minimal={w.minimal} className="tool-list"
      colour={w.settings.ink.colour} onColour={()=>w.open('colour')} colourOpen={w.panel==='colour'}
      activePanel={w.panel==='colour' || (w.panel==='size' && !w.minimal)} size={sizeButton(w)}
      hideColour={w.focus ? !w.focus.tools.includes('Colour') : !!painting}
      onMore={menu ? ()=>w.open('tools') : undefined}
      onLayers={w.focus?.tools.includes('Layers') ? ()=>w.open('layers') : undefined}
      hideHistory={w.focus ? !w.focus.tools.includes('Undo') : false}
      canUndo={w.editor.canUndo} canRedo={w.editor.canRedo}
      onUndo={()=>w.editor.undo()} onRedo={()=>w.editor.redo()}/>;
};

const strip = (w:Workspace) => {
  if (w.focus ? !w.focus.tools.includes('Colour strip') : !['Painting','Diagrams'].includes(w.layout)) return;
  const palette=w.doc.palettes[0] ?? palettes[0];
  return <ColourStrip className="palette-strip" name="Colour strip" colours={palette.colours}
    value={w.settings.ink.colour} onChange={w.colour}/>;
};

const showStarters = (w:Workspace) => w.device==='tablet' && w.starting && !w.flipbook;

export const CanvasBars = ({w}:{readonly w:Workspace}) => {
  if (w.full) return <IconButton icon={Minimize} label="Exit full screen" onClick={()=>w.expand(false)} className="exit-screen"/>;
  if (w.props.item.welcome && !w.focus) return null;
  const extra=!w.focus && !w.minimal;
  return <>
    <aside className="instruments-dock" style={{visibility:w.painting && w.prefs.hideWhileDrawing?'hidden':'visible'}}>
      {toolbar(w)}
      {showStarters(w) && extra &&
        <IconButton label="Starters" caption="Starters" icon={LayoutTemplate} onClick={()=>w.open('starters')}/>}
    </aside>
    {strip(w)}
    {w.device==='desktop' && extra && !w.upright &&
      <ZoomBar className="zoom-tools" zoom={w.view.zoom} onZoom={w.zoom} onFit={()=>w.move(fit)}/>}
  </>;
};
