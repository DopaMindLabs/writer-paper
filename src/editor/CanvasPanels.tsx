import { Panel } from './Panel';
import { Choices } from './Choices';
import { PaperOptions } from './PaperOptions';
import { BrushPicker } from './BrushPicker';
import { BrushSettings } from './BrushSettings';
import { Colour } from './Colour';
import { Layers } from './Layers';
import { Adjust } from './Adjust';
import { Gallery } from './Gallery';
import { ExportCanvas } from './ExportCanvas';
import { Focus } from './Focus';
import { NewCanvas } from './NewCanvas';
import { Preferences } from './Preferences';
import { Picture } from './Picture';
import { Organise } from './Organise';
import { StartCanvas } from './StartCanvas';
import { WorkspaceMenu } from './WorkspaceMenu';
import { allTools } from './tools';
import type { Workspace } from './useWorkspace';

function guides(w:Workspace) {
  const {doc,settings}=w;
  return <>
    <PaperOptions paper={doc.paper} set={paper=>w.edit(draft=>{draft.paper=paper;})}/>
    <h3>Symmetry</h3>
    <Choices name="Symmetry" items={['vertical','horizontal','both','radial'] as const} value={settings.symmetry?.mode??''}
      set={mode=>w.set({symmetry:settings.symmetry?.mode===mode?undefined:{
        mode,centre:{x:doc.width/2,y:doc.height/2},sectors:6,
      }})}/>
  </>;
}

const panels = {
  brushes:['Brushes',BrushPicker],editor:['Edit brush',BrushSettings],colour:['Colour',Colour],
  layers:['Layers',Layers],adjust:['Adjust',Adjust],more:['More',WorkspaceMenu],preferences:['Preferences',Preferences],
  gallery:['Gallery',Gallery],new:['New canvas',NewCanvas],export:['Export',ExportCanvas],focus:['Focus',Focus],
  tags:['Organise',Organise],starters:['Starters',StartCanvas],
} as const;

function contents(w:Workspace) {
  switch(w.panel) {
    case 'picture':case 'scan': return <Picture w={w} initial={w.panel==='scan'?'Scan a sketch':'Trace'}/>;
    case 'guides':return guides(w);
    case 'tools':return (['select','shapes','fill','text','annotate','hand'] as const).map(id=>
      <button key={id} onClick={()=>w.tool(id)}>{allTools[id].label}</button>);
    case null:case 'fullScreen':return null;
    default:{
      const Component=panels[w.panel][1];
      return <Component w={w}/>;
    }
  }
}

export function CanvasPanels({w}:{w:Workspace}) {
  const name=w.panel;
  if (!name || name==='fullScreen') return null;
  const extra={picture:'Add picture',scan:'Scan a sketch',guides:'Guides',tools:'More tools'};
  const title=name in extra ? extra[name as keyof typeof extra] : panels[name as keyof typeof panels][0];
  const dock=w.device==='tablet' && ['brushes','colour','layers','guides','adjust','more','starters'].includes(name);
  return <Panel key={name} name={name} title={title} dock={dock} close={w.close}>{contents(w)}</Panel>;
}
