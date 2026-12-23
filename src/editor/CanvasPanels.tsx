import { createElement } from 'react';
import { Panel } from './Panel';
import { Chips } from '../workspace/controls/Chips';
import { GuidesPanel } from '../workspace/panels/GuidesPanel';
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
import { allTools } from './tools';
import type { Workspace } from './useWorkspace';

const guides = (w:Workspace) => {
  const {doc,settings}=w;
  return <>
    <GuidesPanel paper={doc.paper} dpi={doc.dpi} onPaper={paper=>w.edit(draft=>{draft.paper=paper;})}/>
    <h3>Symmetry</h3>
    <Chips label="Symmetry" options={['vertical','horizontal','both','radial'] as const} value={settings.symmetry?.mode??[]}
      onChange={mode=>w.set({symmetry:settings.symmetry?.mode===mode?undefined:{
        mode,centre:{x:doc.width/2,y:doc.height/2},sectors:6,
      }})}/>
  </>;
};

type PanelName = Exclude<Workspace['panel'], null | 'fullScreen'>;
const titles: Partial<Record<PanelName, string>> = {
  picture:'Add picture', scan:'Scan a sketch', guides:'Guides', tools:'More tools',
  tags:'Organise', starters:'Starters',
};
const panels = {
  brushes:BrushPicker, editor:BrushSettings, colour:Colour, layers:Layers, adjust:Adjust,
  more:WorkspaceMenu, gallery:Gallery, new:NewCanvas,
  export:ExportCanvas, focus:Focus, tags:Organise, starters:StartCanvas,
};

const contents = (w:Workspace, name:PanelName) => {
  switch(name) {
    case 'preferences': return <PreferencesWindow value={w.prefs} onChange={w.preferences} onClose={w.close}/>;
    case 'picture':case 'scan': return <Picture w={w} initial={name==='scan'?'Scan a sketch':'Trace'}/>;
    case 'guides':return guides(w);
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

export const CanvasPanels = ({w}:{readonly w:Workspace}) => {
  const name=w.panel;
  if (!name || name==='fullScreen') return null;
  const dock=w.device!=='phone' && ['brushes','colour','layers','guides','adjust','more','starters'].includes(name);
  return <Panel key={name} name={name} title={titles[name]} dock={dock}
    sheet={w.device==='phone' && name!=='gallery'} close={w.close}>{contents(w,name)}</Panel>;
};
