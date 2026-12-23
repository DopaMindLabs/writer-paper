import { LayersPanel } from '../workspace/panels/LayersPanel';
import type { Workspace } from './useWorkspace';

export function Layers({w}:{w:Workspace}) {
  return <LayersPanel drawing={w.doc} frame={w.frame} selected={w.active} onSelect={w.pickLayer}
    onEdit={w.edit} onClose={w.close} onChangeLayers={()=>w.start(false)}/>;
}
