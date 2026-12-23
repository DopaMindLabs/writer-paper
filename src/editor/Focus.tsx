import { FocusWindow } from '../workspace/windows/FocusWindow';
import type { Workspace } from './useWorkspace';

export const Focus = ({w}:{readonly w:Workspace}) => {
  return <FocusWindow onClose={w.close} onStart={plan=>{
    w.concentrate(plan);
    w.start(false);
    w.tool('brush');
    w.close();
  }}/>;
};
