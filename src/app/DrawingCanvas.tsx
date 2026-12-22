import { useLayoutEffect, useEffectEvent, useRef, useState, type PointerEvent } from 'react';
import { transform, type DrawingDocument, type Sample } from '@dopamindlabs/writer-paper/drawing';
import { pickColour, renderDrawing } from '@dopamindlabs/writer-paper/drawing/export';
import { box, draw, selection, type Stroke } from '../workspace/gestures';
import type { Workspace } from '../workspace/useWorkspace';
import { useNavigation } from '../workspace/useNavigation';

type Input = PointerEvent<HTMLCanvasElement>;
type Gesture = Stroke & {id:number};

function point(e: Input, w:Workspace): Sample {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX-rect.left)/rect.width;
  return {x:(w.view.flipped ? 1-x : x)*w.doc.width, y:(e.clientY-rect.top)*w.doc.height/rect.height,
    pressure:e.pressure || 0.5,tiltX:e.tiltX,tiltY:e.tiltY,twist:e.twist};
}

function apply(doc: DrawingDocument, stroke:Stroke, w:Workspace) {
  const layer = doc.frames[w.frame].layers[w.active];
  if (w.settings.tool !== 'select') {
    draw(layer,stroke,{settings:w.settings,paper:doc.paper});
  } else if (w.ids.length && w.settings.mode.select.length === 1) {
    const {points} = stroke;
    const end = points[points.length-1];
    transform(layer,w.ids,{dx:end.x-points[0].x,dy:end.y-points[0].y});
  }
}

function scene(w:Workspace, stroke?:Stroke) {
  const frames = w.doc.frames.slice();
  const layers = frames[w.frame].layers.map((layer,index) => {
    if (index !== w.active) return w.focus?.fadeLayers ? {...layer,opacity:layer.opacity*0.25} : layer;
    return {...layer,marks:layer.marks.slice(),adjust:w.adjust ?? layer.adjust};
  });
  frames[w.frame] = {layers};
  const doc = {...w.doc,frames};
  if (stroke) apply(doc,stroke,w);
  return doc;
}

function display(canvas:HTMLCanvasElement, w:Workspace, stroke?:Stroke) {
  const doc = scene(w,stroke);
  const scale = Math.min(1,2048/Math.max(doc.width,doc.height));
  const image = renderDrawing(doc,{preview:true,scale,frame:w.frame,
    onion:w.onion && w.flipbook ? {before:1,after:1,opacity:0.25} : undefined});
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(image,0,0);
  if (w.settings.tool !== 'select') return;
  ctx.scale(scale,scale);
  ctx.strokeStyle = '#4677ad';
  ctx.lineWidth = 2/scale;
  ctx.setLineDash([6/scale,4/scale]);
  if (w.ids.length) {
    const {x,y,w:width,h:height} = box(w.ids.map(i => doc.frames[w.frame].layers[w.active].marks[i]));
    ctx.strokeRect(x-4,y-4,width+8,height+8);
  }
  if (stroke && (!w.ids.length || w.settings.mode.select.length > 1)) {
    ctx.beginPath();
    for (const p of stroke.points) ctx.lineTo(p.x,p.y);
    ctx.stroke();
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
  const [error, report] = useState(false);
  const {doc,active,frame,ids,settings,onion,flipbook,adjust,focus} = w;
  const refresh = (preview?:Gesture) => {
    try {
      if (canvas.current) display(canvas.current,w,preview);
      report(false);
    } catch { report(true); }
  };
  const redraw = useEffectEvent(() => refresh());
  useLayoutEffect(() => {
    pending.current = requestAnimationFrame(() => redraw());
    return () => { gesture.current = null; cancelAnimationFrame(pending.current); };
  },[doc,active,frame,ids,settings,onion,flipbook,adjust,focus]);
  function begin(e:Input) {
    if (gesture.current || w.playing !== null || e.button !== 0 || !w.layer.visible || w.layer.locked) return;
    cancelAnimationFrame(pending.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = {id:e.pointerId,points:[point(e,w)],seed:Date.now() >>> 0};
    w.mark(true);
    refresh(gesture.current);
  }
  function move(e:Input) {
    const stroke = gesture.current;
    if (!stroke || stroke.id !== e.pointerId) return;
    if (stroke.points.length < 99999) stroke.points.push(point(e,w));
    cancelAnimationFrame(pending.current);
    pending.current = requestAnimationFrame(() => refresh(stroke));
  }
  function cancel() {
    gesture.current = null;
    w.mark(false);
    cancelAnimationFrame(pending.current);
    refresh();
  }
  function finish(e:Input) {
    const stroke = gesture.current;
    if (stroke?.id !== e.pointerId) return;
    cancel();
    if (e.type !== 'pointerup') return;
    stroke.points.push(point(e,w));
    try { commit(w,stroke); }
    catch { report(true); }
  }
  return {canvas,error,begin,move,finish,cancel};
}

function sample(e:Input, w:Workspace) {
  const ctx = e.currentTarget.getContext('2d');
  const p = point(e,w);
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
  return <div className="artboard" {...nav.bind}>
    <canvas aria-label="Drawing surface" ref={canvas} style={{aspectRatio:w.doc.width/w.doc.height,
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
