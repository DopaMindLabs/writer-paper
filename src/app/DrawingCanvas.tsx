import { useLayoutEffect, useEffectEvent, useRef, useState, type PointerEvent } from 'react';
import type { Sample } from '@dopamindlabs/writer-paper/drawing';
import { pickColour } from '@dopamindlabs/writer-paper/drawing/export';
import { selection, type Stroke } from '../editor/gestures';
import type { Workspace } from '../editor/useWorkspace';
import { useNavigation } from '../editor/useNavigation';
import { apply, previewFrame } from './canvasPreview';

type Input = PointerEvent<HTMLCanvasElement>;
type Gesture = Stroke & {id:number};

function point(e: Input | globalThis.PointerEvent, w:Workspace, rect:DOMRect): Sample {
  const x = (e.clientX-rect.left)/rect.width;
  return {x:(w.view.flipped ? 1-x : x)*w.doc.width, y:(e.clientY-rect.top)*w.doc.height/rect.height,
    pressure:e.pressure || 0.5,tiltX:e.tiltX,tiltY:e.tiltY,twist:e.twist};
}

function append(e:Input,w:Workspace,stroke:Stroke) {
  const rect = e.currentTarget.getBoundingClientRect();
  const events = e.nativeEvent.getCoalescedEvents?.();
  for (const sample of events?.length ? events : [e]) {
    if (stroke.points.length >= 99999) break;
    stroke.points.push(point(sample,w,rect));
  }
}

function commit(w:Workspace, stroke:Stroke) {
  if (w.settings.tool === 'select' && (!w.ids.length || w.settings.mode.select.length > 1)) {
    return w.select(selection(w.layer,stroke.points,w));
  }
  if (w.settings.tool === 'text' && !w.settings.text.trim()) return w.report('Type some text before placing it.');
  w.edit(draft => apply(draft,stroke,w));
  w.used();
  w.start(false);
}

function useStroke(w:Workspace) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const pending = useRef(0);
  const view = useRef<ReturnType<typeof previewFrame> | null>(null);
  const [error, report] = useState(false);
  const {doc,active,frame,ids,settings,onion,flipbook,adjust,focus} = w;
  const selecting = settings.tool === 'select';
  const refresh = (preview?:Gesture) => {
    try {
      view.current ??= previewFrame(w);
      if (canvas.current) view.current(canvas.current,w,preview);
      report(false);
    } catch { report(true); }
  };
  const redraw = useEffectEvent(() => refresh(gesture.current ?? undefined));
  useLayoutEffect(() => {
    view.current = null;
    pending.current = requestAnimationFrame(() => redraw());
    return () => cancelAnimationFrame(pending.current);
  },[doc,active,frame,ids,selecting,onion,flipbook,adjust,focus]);
  function begin(e:Input) {
    if (gesture.current || w.playing !== null || e.button !== 0 || !w.layer.visible || w.layer.locked) return;
    cancelAnimationFrame(pending.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = {id:e.pointerId,points:[point(e,w,e.currentTarget.getBoundingClientRect())],seed:Date.now() >>> 0};
    w.mark(true);
    refresh(gesture.current);
  }
  function move(e:Input) {
    const stroke = gesture.current;
    if (!stroke || stroke.id !== e.pointerId) return;
    append(e,w,stroke);
    cancelAnimationFrame(pending.current);
    pending.current = requestAnimationFrame(() => refresh(stroke));
  }
  function release() {
    gesture.current = null;
    w.mark(false);
    cancelAnimationFrame(pending.current);
  }
  function cancel() {
    if (gesture.current) { release(); refresh(); }
  }
  function finish(e:Input) {
    const stroke = gesture.current;
    if (stroke?.id !== e.pointerId) return;
    if (e.type !== 'pointerup') return cancel();
    release();
    const previous = w.editor.getDocument();
    stroke.points.push(point(e,w,e.currentTarget.getBoundingClientRect()));
    try {
      commit(w,stroke);
      if (previous === w.editor.getDocument()) refresh();
    } catch { refresh(); report(true); }
  }
  return {canvas,error,begin,move,finish,cancel};
}

function sample(e:Input, w:Workspace) {
  const ctx = e.currentTarget.getContext('2d');
  const p = point(e,w,e.currentTarget.getBoundingClientRect());
  if (ctx) w.colour(pickColour(ctx,{x:p.x*ctx.canvas.width/w.doc.width,y:p.y*ctx.canvas.height/w.doc.height}));
}

function outline(w:Workspace,e:Input,node:HTMLSpanElement|null) {
  if (!node) return;
  const diameter = Math.max(4,w.tip.width*e.currentTarget.getBoundingClientRect().width/w.doc.width);
  node.style.width = diameter+'px';
  node.style.left = e.clientX+'px';
  node.style.top = e.clientY+'px';
  node.hidden=false;
}

export function DrawingCanvas({w}:{w:Workspace}) {
  const ring = useRef<HTMLSpanElement>(null);
  const {canvas,cancel,begin,move,finish,error} = useStroke(w);
  const nav = useNavigation(w,cancel);
  const {zoom,x,y,flipped} = w.view;
  const ratio = w.doc.width/w.doc.height;
  const tablet = w.device === 'tablet';
  return <div className="artboard" {...nav.bind}>
    <canvas aria-label="Drawing surface" ref={canvas} style={{aspectRatio:ratio,
      width:tablet ? 'min(100cqw - 16px, (100cqh - 16px) * '+ratio+')' : undefined,
      transform:'translate('+x+'px,'+y+'px) scale('+(flipped ? -zoom : zoom)+','+zoom+')',
      cursor:w.settings.tool === 'hand' ? 'grab' : 'crosshair'}}
      onPointerDown={e => {
        if (w.picking) sample(e,w);
        else if (!nav.moving(e)) begin(e);
      }}
      onPointerMove={e => {outline(w,e,ring.current);move(e);}} onPointerUp={finish}
      onPointerLeave={() => {if (ring.current) ring.current.hidden=true;}}
      onLostPointerCapture={finish} onPointerCancel={finish}/>
    {w.prefs.brushOutline && <span ref={ring} hidden aria-hidden="true" className="brush-outline"/>}
    {error && <p role="alert">Could not draw. Try undoing the last edit.</p>}
    {(!w.layer.visible || w.layer.locked) && <p role="status">Choose a visible, unlocked layer to draw.</p>}
  </div>;
}
