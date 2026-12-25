import { createElement } from 'react';
import { brush } from '@dopamindlabs/writer-paper/drawing';
import { QuickMenu } from '../workspace/bars/QuickMenu';
import { Modal } from '../workspace/controls/Modal';
import { Panel } from './Panel';
import { SizePanel } from '../workspace/panels/SizePanel';
import { LayoutsWindow } from '../workspace/windows/LayoutsWindow';
import { PreferencesWindow } from '../workspace/windows/PreferencesWindow';
import { BrushPicker } from './BrushPicker';
import { BrushSettings } from './BrushSettings';
import { Colour } from './Colour';
import { Layers } from './Layers';
import { Adjust } from './Adjust';
import { Gallery } from './Gallery';
import { ExportCanvas } from './ExportCanvas';
import { Focus } from './Focus';
import { NewCanvas } from './NewCanvas';
import { Picture } from './Picture';
import { Organise } from './Organise';
import { StartCanvas } from './StartCanvas';
import { WorkspaceMenu } from './WorkspaceMenu';
import { CanvasDetails } from './CanvasDetails';
import { Recording } from './Recording';
import { Guides } from './Guides';
import { allTools } from './tools';
import type { Workspace } from './useWorkspace';

type PanelName = Exclude<Workspace['panel'], null | 'fullScreen' | 'quick'>;
const titles: Partial<Record<PanelName, string>> = {
  picture:'Add picture', scan:'Scan a sketch', tools:'More tools', tags:'Tags', starters:'Starters',
};
const panels = {
  brushes:BrushPicker, editor:BrushSettings, colour:Colour, layers:Layers, elements:Layers, adjust:Adjust,
  more:WorkspaceMenu, gallery:Gallery, new:NewCanvas, guides:Guides,
  export:ExportCanvas, focus:Focus, tags:Organise, starters:StartCanvas,
  rename:CanvasDetails, dimensions:CanvasDetails, recording:Recording,
};

const layouts = (w:Workspace) => <LayoutsWindow current={w.layout} hand={w.prefs.hand} onClose={w.close}
  onArrange={()=>w.open('arrange')} onApply={(layout,hand)=>{
    w.preferences({layout,hand});
    w.set({tool:'brush',ink:layout==='Minimal'?brush('pen',{colour:w.settings.ink.colour}):w.settings.ink});
    w.close();
  }}/>;

const contents = (w:Workspace, name:PanelName) => {
  switch(name) {
    case 'layouts':return layouts(w);
    case 'size':return <SizePanel preset={w.tip} onChange={w.resize} minimal={w.minimal}/>;
    case 'preferences':case 'arrange':
      return <PreferencesWindow value={w.prefs} onChange={w.preferences} onClose={w.close}
        section={name==='arrange'?'Buttons and menus':'Canvas'}/>;
    case 'picture':case 'scan': return <Picture w={w} initial={name==='scan'?'Scan a sketch':'Trace'}/>;
    case 'tools':return (['select','shapes','fill','text','annotate','hand'] as const).map(id=>
      <button key={id} className="flex min-h-11 items-center gap-3" onClick={()=>w.tool(id)}>
        {createElement(allTools[id].icon,{size:20,'aria-hidden':true})}{allTools[id].label}
      </button>);
    default:{
      const Component=panels[name];
      return <Component w={w}/>;
    }
  }
};

function quickMenu(w:Workspace) {
  const {x,y}=w.anchor;
  const style={left:'clamp(8px,'+(x-110)+'px,100% - 228px)',top:'clamp(8px,'+(y-110)+'px,100% - 228px)'};
  const choose=(action:string)=>{
    w.close();
    switch(action) {
      case 'Colour':return w.open('colour');
      case 'Undo':return w.editor.undo();
      case 'Pick colour':return w.dropper(true);
      case 'Eraser':return w.tool('eraser');
      case 'Select':return w.tool('select');
      case 'Move canvas':return w.tool('hand');
      case 'Flip view':return w.move({...w.view,flipped:!w.view.flipped});
    }
  };
  return <Modal dock label="quick" style={style} onClose={w.close}>
    <QuickMenu colour={w.settings.ink.colour} onSelect={choose}/>
  </Modal>;
}

export const CanvasPanels = ({w}:{readonly w:Workspace}) => {
  const name=w.panel;
  if (!name || name==='fullScreen') return null;
  if (name==='quick') return quickMenu(w);
  const phone=w.device==='phone';
  const dock=phone ? ['size','guides'].includes(name) :
    ['brushes','colour','layers','elements','guides','size','adjust','more','starters'].includes(name);
  const pinned=!phone && ['guides','adjust','layers','elements','more'].includes(name);
  const title=phone && name==='more' ? w.props.item.title || 'Untitled' : titles[name];
  return <Panel key={name} name={name} title={title} dock={dock} pinned={pinned}
    sheet={phone && !dock && name!=='gallery'} close={w.close}>{contents(w,name)}</Panel>;
};
