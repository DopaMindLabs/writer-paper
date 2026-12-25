import { page } from '../app/pages';
import { NewCanvasWindow } from '../workspace/windows/NewCanvasWindow';
import { openCanvas } from './preferences';
import type { Workspace } from './useWorkspace';

export function NewCanvas({w}:{w:Workspace}) {
  return <NewCanvasWindow paper={w.prefs.paper} onClose={w.close} onCreate={(doc,kind)=>{
    const flipbook=kind==='Flipbook';
    w.close();
    w.props.select({...page('Untitled',flipbook?doc:openCanvas(doc,w.prefs,w.storage)),flipbook});
  }}/>;
}
