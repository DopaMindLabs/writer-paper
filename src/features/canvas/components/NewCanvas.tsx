import { page } from '@/core/storage/pages';
import { NewCanvasWindow } from './NewCanvasWindow';
import type { Workspace } from '@/editor/useWorkspace';

export function NewCanvas({w}:{w:Workspace}) {
  return <NewCanvasWindow paper={w.prefs.paper} page={w.device!=='desktop'} onClose={w.close} onCreate={(doc,kind)=>{
    w.close();
    w.props.select({...page('Untitled',doc),flipbook:kind==='Flipbook'});
  }}/>;
}
