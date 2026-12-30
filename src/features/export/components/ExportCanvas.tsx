import { ExportWindow } from './ExportWindow';
import { exportCanvas } from '@/core/storage/files';
import type { Workspace } from '@/editor/useWorkspace';

export function ExportCanvas({w}:{w:Workspace}) {
  return <ExportWindow drawing={w.doc} layer={w.active} frame={w.frame} selection={w.ids}
    onShare={typeof navigator.share==='function'?options=>exportCanvas({...w.props.item,frame:w.frame},options,true):undefined}
    page={w.device!=='desktop'} onClose={w.close} onExport={async options=>{
      await exportCanvas({...w.props.item,frame:w.frame},options);
      w.close();
    }}/>;
}
