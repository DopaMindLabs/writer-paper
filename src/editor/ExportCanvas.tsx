import { ExportWindow } from '../workspace/windows/ExportWindow';
import { exportCanvas } from '../app/files';
import type { Workspace } from './useWorkspace';

export function ExportCanvas({w}:{w:Workspace}) {
  return <ExportWindow drawing={w.doc} layer={w.active} frame={w.frame} selection={w.ids}
    onClose={w.close} onExport={async options=>{
      await exportCanvas({...w.props.item,frame:w.frame},options);
      w.close();
    }}/>;
}
