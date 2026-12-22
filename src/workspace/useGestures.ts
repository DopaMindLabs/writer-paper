import { useEffect, useRef, type PointerEvent } from 'react';
import { distance, type Coord } from '@dopamindlabs/writer-paper/drawing';
import type { Workspace } from './useWorkspace';
import type { PaperPreferences } from './windows/preferences';

type Gesture = keyof PaperPreferences['gestures'];
function activate(w:Workspace,gesture:Gesture) {
  switch (w.prefs.gestures[gesture]) {
    case 'Undo': return w.editor.undo();
    case 'Redo': return w.editor.redo();
    case 'Eraser': return w.tool('eraser');
    case 'Pick colour': return w.dropper(true);
    case 'Quick menu': return w.open('more');
  }
}

export function useGestures(w:Workspace,cancel:()=>void) {
  const count = useRef(0);
  const started = useRef(0);
  const origin = useRef<Coord>({x:0,y:0});
  const timer = useRef(0);
  const lastTap = useRef(-Infinity);
  const tap = useRef<Coord>({x:0,y:0});
  useEffect(() => () => clearTimeout(timer.current),[]);
  function clear() { clearTimeout(timer.current); count.current=0; }
  function start(e:PointerEvent,fingers:number) {
    if (w.props.item.welcome) return;
    if (e.pointerType === 'pen' && e.button === 2) {
      e.preventDefault();
      activate(w,'Pen button');
    }
    if (e.pointerType === 'pen') penTap(e);
    if (e.pointerType !== 'touch') return;
    clearTimeout(timer.current);
    count.current = fingers;
    started.current = e.timeStamp;
    origin.current = {x:e.clientX,y:e.clientY};
    if (fingers === 1 && w.prefs.gestures['Touch and hold'] !== 'Nothing') {
      timer.current = window.setTimeout(() => {
        cancel();
        activate(w,'Touch and hold');
      },550);
    }
  }
  function move(e:PointerEvent) {
    const here={x:e.clientX,y:e.clientY};
    if (distance(origin.current,here) > 8) clear();
    if (distance(tap.current,here) > 8) lastTap.current=-Infinity;
  }
  function end(e:PointerEvent) {
    if (e.type==='pointerup' && e.timeStamp-started.current < 350) {
      if (count.current === 2) activate(w,'Two-finger tap');
      if (count.current === 3) activate(w,'Three-finger tap');
    }
    clear();
  }
  function penTap(e:PointerEvent) {
    if (e.pointerType !== 'pen' || e.button !== 0) return;
    if (e.timeStamp-lastTap.current < 300) activate(w,'Pen double tap');
    tap.current={x:e.clientX,y:e.clientY};
    lastTap.current=e.timeStamp;
  }
  return {start,move,end};
}
