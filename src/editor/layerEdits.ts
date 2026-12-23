import { editLayer } from '../workspace/panels/layerEdits';
import type { Workspace } from './useWorkspace';

export function changeLayer(w:Workspace,action:string) {
  let index=w.active;
  w.edit(doc=>{ index=editLayer(doc,{frame:w.frame,index},action); });
  w.pickLayer(index);
  w.start(false);
}
