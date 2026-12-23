import { useEffect, useEffectEvent, useRef, type PointerEvent, type WheelEvent } from 'react';
import { distance, type Coord } from '@dopamindlabs/writer-paper/drawing';
import { fit, type Workspace } from './useWorkspace';
import { useGestures } from './useGestures';
import { changeLayer } from './layerEdits';
import type { ToolId } from './tools';

const shortcuts:Record<string,ToolId> = {b:'brush',e:'eraser',s:'select',u:'shapes',g:'fill',t:'text'};
function layerCommand(w:Workspace,name:string) {
  try {
    changeLayer(w,name);
  } catch { w.report('Choose an editable layer for this action.'); }
}
function modifier(w:Workspace,key:string,shift:boolean) {
  switch (key) {
    case 'z': return shift ? w.editor.redo() : w.editor.undo();
    case '0': case '1': return w.move(fit);
    case 'k': return w.open('gallery');
    case 'j': return layerCommand(w,'Duplicate');
    case 'e': return layerCommand(w,'Merge down');
    default: return false;
  }
}
function command(w: Workspace, e:KeyboardEvent) {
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
}

function useKeys(w:Workspace) {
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
}

type View = typeof fit;

function usePan(w:Workspace) {
  const centre = useRef<Coord>({x:0,y:0});
  const pending = useRef<View | null>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current),[]);
  function start(artboard:Element) {
    const rect = artboard.querySelector('canvas')?.getBoundingClientRect();
    if (rect) centre.current = {x:rect.left+rect.width/2-w.view.x,y:rect.top+rect.height/2-w.view.y};
  }
  function flush() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    if (pending.current) w.move(pending.current);
    pending.current = null;
  }
  function move(previous:Coord,next:Coord,other?:Coord) {
    const old = pending.current ?? w.view;
    const ratio = other ? distance(next,other)/Math.max(1,distance(previous,other)) : 1;
    const zoom = Math.min(8,Math.max(0.1,old.zoom*ratio));
    // Scale around the old midpoint, then translate to the new midpoint.
    const delta = (k:'x'|'y') => {
      if (!other) return old[k]+next[k]-previous[k];
      const anchor = (other[k]+previous[k])/2-centre.current[k]-old[k];
      return old[k]+(next[k]-previous[k])/2+anchor*(1-zoom/old.zoom);
    };
    pending.current = {...old,zoom,x:delta('x'),y:delta('y')};
    if (!frame.current) frame.current=requestAnimationFrame(flush);
  }
  return {start,move,flush};
}

function useBlur(reset:()=>void) {
  const clear=useEffectEvent(reset);
  useEffect(()=>{
    const blur=()=>clear();
    window.addEventListener('blur',blur);
    return ()=>window.removeEventListener('blur',blur);
  },[]);
}

export function useNavigation(w:Workspace,cancel:()=>void) {
  const space = useKeys(w);
  const pan = usePan(w);
  const gestures = useGestures(w,cancel);
  const touches = useRef(new Map<number,Coord>());
  const pen = useRef<number | null>(null);
  function palm(e:PointerEvent) {
    if (e.pointerType === 'touch' && pen.current !== null) return true;
    if (e.pointerType === 'pen' && e.button===0) {
      if (touches.current.size) cancel();
      touches.current.clear();
      gestures.clear();
      pen.current=e.pointerId;
    }
    return false;
  }
  const moving = (e:PointerEvent) => e.button===1 || space.current || w.settings.tool === 'hand' ||
    (e.pointerType === 'touch' && (w.prefs.penOnly || touches.current.size > 1));
  function start(e:PointerEvent) {
    if (palm(e)) return e.stopPropagation();
    if (w.panel && w.device === 'tablet') w.close();
    if (e.pointerType === 'touch') touches.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    gestures.start(e,touches.current.size);
    if (moving(e)) {
      cancel();
      pan.start(e.currentTarget);
      touches.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
      for (const id of touches.current.keys()) e.currentTarget.setPointerCapture(id);
    }
  }
  function move(e:PointerEvent) {
    gestures.move(e);
    const previous = touches.current.get(e.pointerId);
    if (!previous) return;
    const next = {x:e.clientX,y:e.clientY};
    const other = [...touches.current.values()].find(p => p !== previous);
    touches.current.set(e.pointerId,next);
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    pan.move(previous,next,other);
  }
  function stop(e:PointerEvent) {
    if (pen.current===e.pointerId) pen.current=null;
    pan.flush();
    gestures.end(e);
    touches.current.delete(e.pointerId);
  }
  useBlur(()=>{
    pen.current=null;
    touches.current.clear();
    gestures.clear();
    cancel();
  });
  function wheel(e:WheelEvent) {
    if (e.ctrlKey || e.metaKey) w.zoom(w.view.zoom * (e.deltaY > 0 ? 0.8 : 1.25));
  }
  return {moving,bind:{onPointerDownCapture:start,onPointerMove:move,onPointerUp:stop,onPointerCancel:stop,onWheel:wheel}};
}
