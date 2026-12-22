import { palettes, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { exportCanvas } from '../app/files';
import { page } from '../app/pages';
import { Window } from './controls/Window';
import { Modal } from './controls/Modal';
import { IconButton } from './controls/IconButton';
import { BrushesPanel } from './panels/BrushesPanel';
import { ColourPanel } from './panels/ColourPanel';
import { GuidesPanel } from './panels/GuidesPanel';
import { LayersPanel } from './panels/LayersPanel';
import { AdjustPanel } from './panels/AdjustPanel';
import { BrushEditor } from './windows/BrushEditor';
import { PreferencesWindow } from './windows/PreferencesWindow';
import { NewCanvasWindow } from './windows/NewCanvasWindow';
import { ExportWindow } from './windows/ExportWindow';
import { FocusWindow } from './windows/FocusWindow';
import { Gallery } from './Gallery';
import { Picture } from './Picture';
import { Organise } from './Organise';
import { openCanvas } from './preferences';
import { WorkspaceMenu } from './WorkspaceMenu';
import { allTools, type ToolId } from './tools';
import type { Workspace } from './useWorkspace';

function tools(w:Workspace) {
  const {settings:s,doc,edit,close} = w;
  switch (w.panel) {
    case 'adjust': return <AdjustPanel value={w.adjust ?? w.layer.adjust ?? {}} onChange={w.compare} onApply={() => {
      edit(draft => {draft.frames[w.frame].layers[w.active].adjust=w.adjust ?? w.layer.adjust;});
      close();
    }} onCancel={close} className="w-80 max-w-full"/>;
    case 'brushes': return <Window title="Brushes" onClose={close} className="h-[480px] w-[720px] max-w-full">
      <BrushesPanel value={s.ink} stroke={s.stroke} narrow={w.device==='phone'} saved={doc.brushes}
        onChange={ink => w.set({ink:{...ink,colour:s.ink.colour}})} onStroke={stroke => w.set({stroke})}
        onEdit={() => w.open('editor')}/>
    </Window>;
    case 'editor': return <BrushEditor preset={s.ink} onChange={ink => w.set({ink})} onClose={close} onDuplicate={() => {
      edit(draft => {draft.brushes.push({...s.ink,name:'Brush '+(draft.brushes.length+1)});});
      w.open('brushes');
    }}/>;
    case 'colour': return <Window title="Colour" onClose={close} className="h-[510px] w-[348px] max-w-full">
      <ColourPanel colour={s.ink.colour} previous={w.previous} recent={w.recent} onChange={w.colour}
        palettes={doc.palettes.length ? doc.palettes : palettes}
        onPalettes={next => edit(draft => {draft.palettes=next;})}
        onPick={() => {w.dropper(true);close();}}/>
    </Window>;
    case 'guides': return <Window title="Guides" onClose={close} className="w-72 max-w-full">
      <GuidesPanel paper={doc.paper} dpi={doc.dpi} onPaper={paper => edit(draft => {draft.paper=paper;})}/>
      <div className="flex gap-2 px-3 pb-3">
        {(['vertical','horizontal','both','radial'] as const).map(mode => <button key={mode} type="button"
          className="p-1 capitalize aria-pressed:bg-ink aria-pressed:text-paper" aria-pressed={s.symmetry?.mode===mode}
          onClick={() => w.set({symmetry:s.symmetry?.mode===mode ? undefined :
            {mode,centre:{x:doc.width/2,y:doc.height/2},sectors:6}})}>{mode}</button>)}
      </div>
    </Window>;
    case 'tools': return <Window title="More tools" onClose={close}>
      <div className="flex flex-wrap gap-2 p-4">
        {(['select','shapes','fill','text','annotate','hand'] as ToolId[]).map(id =>
          <IconButton key={id} {...allTools[id]} onClick={() => w.tool(id)}/>)}
      </div>
    </Window>;
    case 'more': return <WorkspaceMenu w={w}/>;
  }
}

function panels(w:Workspace) {
  const {doc,frame,active,edit,close,props} = w;
  const oneFrame = (drawing:DrawingDocument) => ({...drawing,frames:[drawing.frames[frame]]});
  switch (w.panel) {
    case 'layers': return <LayersPanel drawing={oneFrame(doc)} selected={active} onSelect={w.pickLayer}
      onEdit={change => {w.start(false); edit(draft => change(oneFrame(draft)));}} onClose={close} className="w-72 max-w-full"/>;
    case 'preferences': return <PreferencesWindow value={w.prefs} onChange={w.preferences} onClose={close}/>;
    case 'new': return <NewCanvasWindow paper={w.prefs.paper} onClose={close} onCreate={(drawing,kind) => {
      close();
      props.select({...page('Untitled',kind === 'Flipbook' ? drawing : openCanvas(drawing,w.prefs,w.storage)),flipbook:kind === 'Flipbook'});
    }}/>;
    case 'export': return <ExportWindow drawing={doc} frame={frame} selection={w.ids} layer={active} onClose={close}
      onExport={async options => { await exportCanvas({...props.item,frame},options); close(); }}/>;
    case 'focus': return <FocusWindow onClose={close} onStart={plan => {w.concentrate(plan); w.start(false); close();}}/>;
    case 'tags': return <Organise w={w}/>;
    case 'picture': case 'scan': return <Picture w={w} initial={w.panel === 'scan' ? 'Scan a sketch' : 'Trace'}/>;
    case 'gallery': return <Gallery w={w}/>;
    default: return tools(w);
  }
}

export function CanvasPanels({w}:{w:Workspace}) {
  if (!w.panel) return null;
  return <Modal key={w.panel} label={w.panel} onClose={w.close} sheet={w.device==='phone' && w.panel!=='gallery'}>
    {panels(w)}
  </Modal>;
}
