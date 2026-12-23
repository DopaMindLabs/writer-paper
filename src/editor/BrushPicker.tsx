import { BrushesPanel } from '../workspace/panels/BrushesPanel';
import { chooseBrush } from './brushes';
import type { Workspace } from './useWorkspace';

export function BrushPicker({w}:{w:Workspace}) {
  return <BrushesPanel value={w.settings.ink} saved={w.doc.brushes} narrow={w.device!=='desktop'}
    onChange={preset=>chooseBrush(w,preset)} onEdit={()=>w.open('editor')}
    stroke={w.settings.stroke} onStroke={stroke=>w.set({stroke})}
    penOnly={w.prefs.penOnly} onPenOnly={penOnly=>w.preferences({penOnly})} onClose={w.close}/>;
}
