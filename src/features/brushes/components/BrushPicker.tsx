import { BrushesPanel } from './BrushesPanel';
import { chooseBrush } from '@/features/brushes/services/chooseBrush';
import type { Workspace } from '@/editor/useWorkspace';

export function BrushPicker({w}:{w:Workspace}) {
  return <BrushesPanel value={w.settings.ink} saved={w.doc.brushes} narrow={w.device==='phone'}
    onChange={preset=>chooseBrush(w,preset)} onEdit={()=>w.open('editor')}
    stroke={w.settings.stroke} onStroke={stroke=>w.set({stroke})}
    onClose={w.close}/>;
}
