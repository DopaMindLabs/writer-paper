import { page } from '@/core/storage/pages';
import { NewCanvasWindow } from './NewCanvasWindow';
import { openCanvas } from '@/features/settings/services';
import type { Workspace } from '@/editor/useWorkspace';

export function NewCanvas({w}:{w:Workspace}) {
  return <NewCanvasWindow paper={w.prefs.paper} page={w.device!=='desktop'} onClose={w.close} onCreate={(doc,kind)=>{
    const flipbook=kind==='Flipbook';
    w.close();
    w.props.select({...page('Untitled',flipbook?doc:openCanvas(doc,w.prefs,w.storage)),flipbook});
  }}/>;
}
