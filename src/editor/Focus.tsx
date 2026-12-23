import { FocusWindow } from '../workspace/windows/FocusWindow';
import type { Workspace } from './useWorkspace';

export function Focus({w}:{w:Workspace}) {
  return <FocusWindow onClose={w.close} onStart={plan=>{
    w.concentrate({...plan,minutes:plan.minutes ?? 0,tools:[...plan.tools]});
    w.start(false);
    w.tool('brush');
    w.close();
  }}/>;
}
