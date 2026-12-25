import { useLayoutEffect, useEffectEvent, useRef, useState, type PointerEvent } from 'react';
import type { Sample } from '@dopamindlabs/writer-paper/drawing';
import { pickColour } from '@dopamindlabs/writer-paper/drawing/export';
import { selection, type Stroke } from '@/editor/gestures';
import type { Workspace } from '@/editor/useWorkspace';
import { useNavigation } from '@/editor/useNavigation';
import { loadDrawingFonts } from '@/shared/utils/loadDrawingFonts';
import { RulerOverlay } from './RulerOverlay';
import { WingGuide } from '@/features/templates';
import { apply, paperBounds, previewFrame } from './canvasPreview';

type Input = PointerEvent<HTMLCanvasElement>;
type Gesture = Stroke & {id:number};

function point(e: Input | globalThis.PointerEvent, w:Workspace, rect:DOMRect): Sample {
  const x = (e.clientX-rect.left)/rect.width;
  return {x:(w.view.flipped ? 1-x : x)*w.doc.width, y:(e.clientY-rect.top)*w.doc.height/rect.height,
    pressure:e.pressure || 0.5,tiltX:e.tiltX,tiltY:e.tiltY,twist:e.twist};
}

function append(e:Input,w:Workspace,stroke:Stroke) {
  const rect = paperBounds(e.currentTarget);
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

function usePreview(w:Workspace) {
  const pending = useRef(0);
  const view = useRef<ReturnType<typeof previewFrame> | null>(null);
  const placement = useRef(w.view);
  const {doc,active,frame,ids,settings,onion,flipbook,adjust,focus} = w;
  const selecting = settings.tool === 'select';
  const canvas = useRef<HTMLCanvasElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [error, report] = useState(false);
  const refresh = (preview?:Gesture) => {
    try {
      if (!canvas.current) return;
      view.current ??= previewFrame(w,canvas.current);
      view.current(w,preview);
      report(false);
    } catch { report(true); }
  };
  const redraw = useEffectEvent(() => refresh(gesture.current ?? undefined));
  useLayoutEffect(() => {
    let live = true;
    const paint = () => {
      if (!live) return;
      view.current = null;
      cancelAnimationFrame(pending.current);
      pending.current = requestAnimationFrame(() => redraw());
    };
    // Navigation already batches pointer moves per frame. Paint the new crop
    // before the browser can show the previous pixels at the new page size.
    if (placement.current !== w.view) {
      placement.current = w.view;
      view.current = null;
      redraw();
    } else paint();
    loadDrawingFonts(doc,frame,onion)?.then(paint, paint);
    return () => { live = false; cancelAnimationFrame(pending.current); };
  },[doc,active,frame,ids,selecting,onion,flipbook,adjust,focus,w.view]);
  useLayoutEffect(() => {
    const desk = canvas.current?.closest('.artboard');
    if (!desk) return;
    const resize = () => { view.current = null; redraw(); };
    const observer = new ResizeObserver(resize);
    observer.observe(desk);
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize',resize);
    viewport?.addEventListener('scroll',resize);
    window.addEventListener('resize',resize);
    return () => {
      observer.disconnect();
      viewport?.removeEventListener('resize',resize);
      viewport?.removeEventListener('scroll',resize);
      window.removeEventListener('resize',resize);
    };
  },[]);
  const stop = () => cancelAnimationFrame(pending.current);
  function schedule(stroke:Gesture) {
    stop();
    pending.current = requestAnimationFrame(() => refresh(stroke));
  }
  return {canvas,gestureRef:gesture,error,report,refresh,schedule,stop};
}

function useStroke(w:Workspace) {
  const {canvas,gestureRef,error,report,refresh,schedule,stop} = usePreview(w);
  function begin(e:Input) {
    if (gestureRef.current || w.playing !== null || e.button !== 0 || !w.layer.visible || w.layer.locked) return;
    stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    gestureRef.current = {id:e.pointerId,points:[point(e,w,paperBounds(e.currentTarget))],seed:Date.now() >>> 0};
    w.mark(true);
    refresh(gestureRef.current);
  }
  function move(e:Input) {
    const stroke = gestureRef.current;
    if (!stroke || stroke.id !== e.pointerId) return;
    append(e,w,stroke);
    schedule(stroke);
  }
  function release() {
    gestureRef.current = null;
    w.mark(false);
    stop();
  }
  function cancel() {
    if (gestureRef.current) { release(); refresh(); }
  }
  function finish(e:Input) {
    const stroke = gestureRef.current;
    if (stroke?.id !== e.pointerId) return;
    if (e.type !== 'pointerup') return cancel();
    release();
    const previous = w.editor.getDocument();
    stroke.points.push(point(e,w,paperBounds(e.currentTarget)));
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
  const diameter = Math.max(4,w.tip.width*paperBounds(e.currentTarget).width/w.doc.width);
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
  // Give WebKit the final layout size. A scaled ancestor can magnify a
  // composited canvas even when its backing store has enough pixels.
  const fit = {
    aspectRatio:ratio, left:x, top:y, '--zoom':zoom,
    width:`calc(min(100cqw - var(--inset), (100cqh - var(--inset)) * ${ratio}, var(--page-limit, 100cqw)) * var(--zoom))`,
    transform:flipped ? 'scale(-1,1)' : undefined,
  };
  return <div className="artboard" {...nav.bind}>
    <div className="drawing-page" style={fit}>
      <canvas aria-label="Drawing surface" ref={canvas} style={{
        cursor:w.settings.tool === 'hand' ? 'grab' : 'crosshair'}}
        onPointerDown={e => {
          if (w.picking) sample(e,w);
          else if (!nav.moving(e)) begin(e);
        }}
        onPointerMove={e => {outline(w,e,ring.current);move(e);}} onPointerUp={finish}
        onPointerLeave={() => {if (ring.current) ring.current.hidden=true;}}
        onLostPointerCapture={finish} onPointerCancel={finish}/>
    </div>
    {w.settings.ruler && <RulerOverlay ruler={w.settings.ruler} doc={w.doc} style={fit}/>}
    {w.props.item.welcome && !w.painting && <WingGuide style={fit} variation={w.props.item.welcomeVariation}/>}
    {w.prefs.brushOutline && <span ref={ring} hidden aria-hidden="true" className="brush-outline"/>}
    {error && <p role="alert">Could not draw. Try undoing the last edit.</p>}
    {(!w.layer.visible || w.layer.locked) && <p role="status">Choose a visible, unlocked layer to draw.</p>}
  </div>;
}
