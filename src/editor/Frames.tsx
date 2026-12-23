import { FlipbookStrip } from '../workspace/panels/FlipbookStrip';
import type { Workspace } from './useWorkspace';

export function Frames({w}:{w:Workspace}) {
  return <FlipbookStrip drawing={w.doc} frame={w.frame} onPreview={w.preview} onFrame={w.seek}
    onEdit={w.edit} onion={w.onion} onOnion={w.fade}/>;
}
