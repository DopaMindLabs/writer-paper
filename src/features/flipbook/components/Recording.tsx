import { useEffect, useState } from 'react';
import { exportVideo } from '@dopamindlabs/writer-paper/drawing/export';
import { deliver } from '@/core/storage/files';
import { Window } from '@/shared/components/controls/Window';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { Action } from '@/shared/components/controls/Action';
import { Chips } from '@/shared/components/controls/Chips';
import { WindowNotice } from '@/shared/components/controls/WindowNotice';
import { DrawingImage } from '@/shared/components/DrawingImage';
import type { Workspace } from '@/editor/useWorkspace';

const durations=['15 seconds','30 seconds','60 seconds','Real time'] as const;

export const Recording = ({w}:{readonly w:Workspace}) => {
  const [speed,choose]=useState<typeof durations[number]>(durations[0]);
  const [pending,start]=useState<AbortController>();
  const [failed,report]=useState(false);
  useEffect(()=>()=>pending?.abort(),[pending]);
  const run=async ()=>{
    const controller=new AbortController();
    start(controller);
    report(false);
    try {
      const video=await exportVideo(w.captures,{
        signal:controller.signal,realTime:speed==='Real time',
        durationMs:speed==='Real time'?undefined:parseInt(speed)*1000,
      });
      await deliver(w.props.item.title,'webm',video);
    } catch { report(!controller.signal.aborted); }
    finally { start(undefined); }
  };
  return <Window title="Time-lapse" onClose={w.close} footer={<>
    {failed && <WindowNotice message="Could not export video"/>}
    {pending ? <Action onClick={()=>pending.abort()}>Stop export</Action> :
      <Action kind="primary" disabled={w.captures.length<2} onClick={run}>{failed?'Try again':'Export video'}</Action>}
  </>}>
    <div className="panel-body">
      <DrawingImage drawing={w.doc} frame={w.frame} width={420} className="max-h-52 object-contain"/>
      <SwitchRow label="Keep recording" checked={w.recording} onChange={w.record}/>
      <p className="caption">Steps are kept until you close this canvas.</p>
      <Chips label="Duration" options={durations} value={speed} onChange={choose}/>
    </div>
  </Window>;
};
