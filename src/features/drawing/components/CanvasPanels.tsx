import { createElement } from 'react';
import { brush } from '@dopamindlabs/writer-paper/drawing';
import { BrushPicker, BrushSettings, SizePanel } from '@/features/brushes';
import { CanvasDetails, Guides, NewCanvas, Picture } from '@/features/canvas';
import { Colour } from '@/features/colour';
import { ExportCanvas } from '@/features/export';
import { Recording } from '@/features/flipbook';
import { Focus } from '@/features/focus';
import { Gallery, Organise } from '@/features/gallery';
import { Adjust, Layers } from '@/features/layers';
import { SettingsPage } from '@/features/settings';
import { StartCanvas } from '@/features/templates';
import { QuickMenu } from './QuickMenu';
import { Modal } from '@/shared/components/controls/Modal';
import { Panel } from '@/shared/components/controls/Panel';
import { WorkspaceMenu } from './WorkspaceMenu';
import { allTools } from '@/editor/tools';
import type { Workspace } from '@/editor/useWorkspace';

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

const sections = {settings:undefined,arrange:'Buttons',layouts:'Layouts'} as const;
const settings = (w:Workspace,name:keyof typeof sections) => <SettingsPage value={w.prefs} onChange={w.preferences}
  phone={w.device==='phone'} section={sections[name]} onClose={w.close} onLayout={layout=>{
    w.preferences({layout});
    w.set({tool:'brush',ink:layout==='Minimal'?brush('pen',{colour:w.settings.ink.colour}):w.settings.ink});
    w.close();
  }}/>;

const contents = (w:Workspace, name:PanelName) => {
  switch(name) {
    case 'size':return <SizePanel preset={w.tip} onChange={w.resize} minimal={w.minimal}/>;
    case 'settings':case 'arrange':case 'layouts':return settings(w,name);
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

/** Side panels and tool pickers sit beside the drawing. Settings and, on touch screens, the big windows are pages. */
function placement(w:Workspace,name:PanelName) {
  const phone=w.device==='phone';
  const page=name in sections || (w.device!=='desktop' && ['new','export','editor'].includes(name));
  const dock=phone ? ['size','guides'].includes(name) :
    ['brushes','colour','layers','elements','guides','size','adjust','more','starters'].includes(name);
  return {
    page,dock,
    pinned:!phone && ['guides','adjust','layers','elements','more'].includes(name),
    sheet:phone && !dock && !page && name!=='gallery',
  };
}

export const CanvasPanels = ({w}:{readonly w:Workspace}) => {
  const name=w.panel;
  if (!name || name==='fullScreen') return null;
  if (name==='quick') return quickMenu(w);
  const title=w.device==='phone' && name==='more' ? w.props.item.title || 'Untitled' : titles[name];
  return <Panel key={name} name={name} title={title} {...placement(w,name)} close={w.close}>{contents(w,name)}</Panel>;
};
