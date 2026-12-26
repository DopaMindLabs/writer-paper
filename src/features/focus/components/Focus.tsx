import { FocusWindow } from './FocusWindow';
import type { Workspace } from '@/editor/useWorkspace';

export const Focus = ({w}:{readonly w:Workspace}) => {
  return <FocusWindow onClose={w.close} onStart={plan=>{
    w.concentrate(plan);
    w.start(false);
    w.tool('brush');
    w.close();
  }}/>;
};
