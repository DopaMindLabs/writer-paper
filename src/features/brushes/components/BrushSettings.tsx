import { BrushEditor } from './BrushEditor';
import type { Workspace } from '@/editor/useWorkspace';

export function BrushSettings({w}:{w:Workspace}) {
  const ink=w.settings.ink;
  return <BrushEditor preset={ink} saved={w.doc.brushes} page={w.device!=='desktop'} onClose={w.close} onChange={w.change} onDuplicate={()=>{
    w.edit(draft=>draft.brushes.push({...ink,name:'Brush '+(draft.brushes.length+1)}));
    w.open('brushes');
  }}/>;
}
