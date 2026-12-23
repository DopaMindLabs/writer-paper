import { AdjustPanel } from '../workspace/panels/AdjustPanel';
import type { Workspace } from './useWorkspace';

export function Adjust({w}:{w:Workspace}) {
  const current=w.adjust ?? w.layer.adjust ?? {};
  return <AdjustPanel value={current} onChange={w.compare} onCancel={w.close} onApply={()=>{
    w.edit(draft=>{draft.frames[w.frame].layers[w.active].adjust=current;});
    w.close();
  }}/>;
}
