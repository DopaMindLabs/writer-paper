import { useEffect, useEffectEvent, useLayoutEffect, useRef, type PointerEvent } from 'react';
import { distance, type Coord } from '@dopamindlabs/writer-paper/drawing';
import { clampZoom, fit, type Workspace } from './useWorkspace';
import { useGestures } from './useGestures';
import { editLayer, type LayerAction } from '../workspace/panels/layerEdits';
import type { ToolId } from './tools';

const shortcuts:Record<string,ToolId> = {b:'brush',e:'eraser',s:'select',u:'shapes',g:'fill',t:'text'};
const layerCommand = (w:Workspace, action:LayerAction) => {
  try {
    let index = w.active;
    w.edit(draft => { index = editLayer(draft, { frame:w.frame, index:w.active }, action); });
    w.pickLayer(index);
    w.start(false);
  } catch { w.report('Choose an editable layer for this action.'); }
};
const modifier = (w:Workspace,key:string,shift:boolean) => {
  switch (key) {
    case 'z': return shift ? w.editor.redo() : w.editor.undo();
    case '0': case '1': return w.move(fit);
    case 'k': return w.open('gallery');
    case 'j': return layerCommand(w,'Duplicate');
    case 'e': return layerCommand(w,'Merge down');
    default: return false;
  }
};
const command = (w: Workspace, e:KeyboardEvent) => {
  const key = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) return modifier(w,key,e.shiftKey);
  if (key === '[') return w.resize({width:Math.max(1,w.tip.width-1)});
  if (key === ']') return w.resize({width:Math.min(100,w.tip.width+1)});
  if (/^[0-9]$/.test(key)) return w.resize({opacity:Number(key)/10 || 1});
  if (shortcuts[key]) return w.tool(shortcuts[key]);
  if (key === 'i') return w.dropper(true);
  if (key === 'f') return w.expand(!w.full);
  if (key === 'escape') {
    w.expand(false);
    w.select([]);
    w.dropper(false);
    return;
  }
  return false;
};

const useKeys = (w:Workspace) => {
  const space = useRef(false);
  const handle = useEffectEvent((e:KeyboardEvent) => {
    if (w.panel || w.painting) return;
    if (e.target instanceof HTMLElement && e.target.closest('input,textarea,select,[contenteditable=true]')) return;
    if (e.key === ' ') space.current = true;
    if (command(w,e) !== false) e.preventDefault();
  });
  useEffect(() => {
    const press = (e:KeyboardEvent) => handle(e);
    const clear = () => { space.current = false; };
    window.addEventListener('keydown',press);
    window.addEventListener('keyup',clear);
    window.addEventListener('blur',clear);
    return () => {
      window.removeEventListener('keydown',press);
      window.removeEventListener('keyup',clear);
      window.removeEventListener('blur',clear);
    };
  },[]);
  return space;
};

const usePan = (w:Workspace) => {
  const centre = useRef<Coord>({x:0,y:0});
  // Pointer events can arrive after a frame is submitted but before React
  // commits it. Accumulate from the latest gesture position across frames.
  const latest = useRef(w.view);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current),[]);
  const start = (artboard:Element) => {
    if (!frame.current) latest.current = w.view;
    const rect = artboard.querySelector('.drawing-page')?.getBoundingClientRect();
    if (rect) centre.current = {x:rect.left+rect.width/2-w.view.x,y:rect.top+rect.height/2-w.view.y};
  };
  const flush = () => {
    if (!frame.current) return;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    w.move(latest.current);
  };
  const move = (previous:Coord,next:Coord,other?:Coord) => {
    const old = latest.current;
    const ratio = other ? distance(next,other)/Math.max(1,distance(previous,other)) : 1;
    const zoom = clampZoom(old.zoom*ratio);
    // Scale around the old midpoint, then translate to the new midpoint.
    const delta = (k:'x'|'y') => {
      if (!other) return old[k]+next[k]-previous[k];
      const anchor = (other[k]+previous[k])/2-centre.current[k]-old[k];
      return old[k]+(next[k]-previous[k])/2+anchor*(1-zoom/old.zoom);
    };
    latest.current = {...old,zoom,x:delta('x'),y:delta('y')};
    if (!frame.current) frame.current=requestAnimationFrame(flush);
  };
  return {start,move,flush};
};

const useBlur = (reset:()=>void) => {
  const clear=useEffectEvent(reset);
  useEffect(()=>{
    const blur=()=>clear();
    window.addEventListener('blur',blur);
    return ()=>window.removeEventListener('blur',blur);
  },[]);
};

function useWheelZoom(w:Workspace) {
  const ref = useRef<HTMLDivElement>(null);
  const zoom = useEffectEvent((event:WheelEvent) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const factor = event.deltaY > 0 ? 0.8 : 1.25;
    w.move(old => ({...old,zoom:clampZoom(old.zoom*factor)}));
  });
  useLayoutEffect(() => {
    const node=ref.current;
    const wheel=(event:WheelEvent)=>zoom(event);
    node?.addEventListener('wheel',wheel,{passive:false});
    return ()=>node?.removeEventListener('wheel',wheel);
  },[]);
  return ref;
}

export const useNavigation = (w:Workspace,cancel:()=>void) => {
  const space = useKeys(w);
  const pan = usePan(w);
  const gestures = useGestures(w,cancel);
  const touches = useRef(new Map<number,Coord>());
  const pen = useRef<number | null>(null);
  const palm = (e:PointerEvent) => {
    if (e.pointerType === 'touch' && pen.current !== null) return true;
    if (e.pointerType === 'pen' && e.button===0) {
      if (touches.current.size) cancel();
      touches.current.clear();
      gestures.clear();
      pen.current=e.pointerId;
    }
    return false;
  };
  const moving = (e:PointerEvent) => e.button===1 || space.current || w.settings.tool === 'hand' ||
    (e.pointerType === 'touch' && (w.prefs.penOnly || touches.current.size > 1));
  const start = (e:PointerEvent) => {
    if (palm(e)) return e.stopPropagation();
    if (e.pointerType === 'touch') touches.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    gestures.start(e,touches.current.size);
    if (e.defaultPrevented) return e.stopPropagation();
    if (moving(e)) {
      cancel();
      pan.start(e.currentTarget);
      touches.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
      for (const id of touches.current.keys()) e.currentTarget.setPointerCapture(id);
    }
  };
  const move = (e:PointerEvent) => {
    gestures.move(e);
    const previous = touches.current.get(e.pointerId);
    if (!previous) return;
    const next = {x:e.clientX,y:e.clientY};
    const other = [...touches.current.values()].find(p => p !== previous);
    touches.current.set(e.pointerId,next);
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    pan.move(previous,next,other);
  };
  const stop = (e:PointerEvent) => {
    if (pen.current===e.pointerId) pen.current=null;
    pan.flush();
    gestures.end(e);
    touches.current.delete(e.pointerId);
  };
  useBlur(()=>{
    pen.current=null;
    touches.current.clear();
    gestures.clear();
    cancel();
  });
  const ref = useWheelZoom(w);
  return {moving,bind:{ref,onPointerDownCapture:start,onPointerMove:move,onPointerUp:stop,onPointerCancel:stop}};
};
