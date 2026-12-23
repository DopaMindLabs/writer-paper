import { useEffect, useEffectEvent } from 'react';
import {deleteFrame,duplicateFrame,newFrame} from '@dopamindlabs/writer-paper/drawing';
import type {Workspace} from './useWorkspace';

function usePlayback(w:Workspace) {
  const last=w.doc.frames.length-1;
  const playing=w.playing!==null;
  const tick=useEffectEvent(()=>{
    if (w.frame===last && !w.doc.loop) w.seek(last);
    else w.preview((w.frame+1)%(last+1));
  });
  useEffect(()=>{
    if (!playing) return;
    const interval=setInterval(()=>tick(),1000/w.doc.fps);
    return ()=>clearInterval(interval);
  },[playing,w.doc.fps]);
  return playing;
}

export function Frames({w}:{w:Workspace}) {
  const {doc,frame,edit,seek}=w;
  const last=doc.frames.length-1;
  const playing=usePlayback(w);
  function insert(copy:boolean) {
    edit(draft=>{
      if (copy) duplicateFrame(draft,frame);
      else draft.frames.splice(frame+1,0,newFrame());
    });
    seek(frame+1);
  }
  return <section aria-label="Flipbook" className="frames">
    <div>
      <button onClick={()=>seek(0)}>First frame</button>
      <button onClick={()=>playing?seek(frame):w.preview(frame)}>{playing?'Pause':'Play'}</button>
      <button onClick={()=>seek(last)}>Last frame</button>
      <button aria-pressed={doc.loop} onClick={()=>edit(draft=>{draft.loop=!draft.loop;})}>Loop</button>
      <button disabled={doc.fps<=1} onClick={()=>edit(draft=>{draft.fps--;})}>Slower</button>
      <span>{doc.fps} fps</span>
      <button disabled={doc.fps>=120} onClick={()=>edit(draft=>{draft.fps++;})}>Faster</button>
      <button disabled={last>=999} onClick={()=>insert(false)}>New frame</button>
      <button disabled={last>=999} onClick={()=>insert(true)}>Duplicate frame</button>
      <button disabled={!last} onClick={()=>{edit(draft=>deleteFrame(draft,frame));seek(Math.max(0,frame-1));}}>Delete frame</button>
      <button aria-pressed={w.onion} onClick={()=>w.fade(!w.onion)}>Show frames before and after</button>
    </div>
    <div>{doc.frames.map((_,i)=><button key={i} aria-current={i===frame} onClick={()=>seek(i)}>Frame {i+1}</button>)}</div>
  </section>;
}
