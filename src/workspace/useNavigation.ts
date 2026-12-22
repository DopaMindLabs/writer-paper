import { useEffect, useEffectEvent, useRef, type PointerEvent, type WheelEvent } from 'react';
import { distance, type Coord } from '@dopamindlabs/writer-paper/drawing';
import { fit, type Workspace } from './useWorkspace';
import { useGestures } from './useGestures';
import { layerEdits } from './panels/layerEdits';
import type { ToolId } from './tools';

const shortcuts:Record<string,ToolId> = {b:'brush',e:'eraser',s:'select',u:'shapes',g:'fill',t:'text'};
function layerCommand(w:Workspace,name:string) {
  try {
    let index = w.active;
    w.edit(doc => { index=layerEdits[name]({...doc,frames:[doc.frames[w.frame]]},w.active); });
    w.pickLayer(index);
    w.start(false);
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
    if (w.panel || w.painting || w.props.item.welcome) return;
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

export function useNavigation(w:Workspace,cancel:()=>void) {
  const space = useKeys(w);
  const gestures = useGestures(w,cancel);
  const touches = useRef(new Map<number,Coord>());
  const moving = (e:PointerEvent) => space.current || w.settings.tool === 'hand' ||
    (e.pointerType === 'touch' && (w.prefs.penOnly || touches.current.size > 1));
  function start(e:PointerEvent) {
    if (e.pointerType === 'touch') touches.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    gestures.start(e,touches.current.size);
    if (moving(e)) {
      cancel();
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
    const factor = other ? distance(next,other)/Math.max(1,distance(previous,other)) : 1;
    const size = touches.current.size;
    w.move(old => ({...old,zoom:Math.min(8,Math.max(0.1,old.zoom*factor)),
      x:old.x+(next.x-previous.x)/size,y:old.y+(next.y-previous.y)/size}));
  }
  function stop(e:PointerEvent) { gestures.end(e); touches.current.delete(e.pointerId); }
  function wheel(e:WheelEvent) {
    if (e.ctrlKey || e.metaKey) w.zoom(w.view.zoom * (e.deltaY > 0 ? 0.8 : 1.25));
  }
  return {moving,bind:{onPointerDownCapture:start,onPointerMove:move,onPointerUp:stop,onPointerCancel:stop,onWheel:wheel}};
}
