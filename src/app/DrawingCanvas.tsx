import { useLayoutEffect, useEffectEvent, useRef, useState, type PointerEvent } from 'react';
import { paint, type BrushPreset, type DrawingController, type DrawingDocument,
  type Sample } from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing } from '@dopamindlabs/writer-paper/drawing/export';

type Props = { editor: DrawingController; ink: BrushPreset; active: number; frame: number };
type Gesture = { id: number; points: Sample[]; seed: number };
type Input = PointerEvent<HTMLCanvasElement>;

function point(e: Input, doc: DrawingDocument): Sample {
  const rect = e.currentTarget.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * doc.width / rect.width,
    y: (e.clientY - rect.top) * doc.height / rect.height,
    pressure: e.pressure || 0.5,
  };
}

// Only paint appends marks. Share the untouched layers with the frozen snapshot.
function previewScene(doc: DrawingDocument, frame: number, active: number) {
  const frames = doc.frames.slice();
  const layers = frames[frame].layers.slice();
  layers[active] = {...layers[active], marks:layers[active].marks.slice()};
  frames[frame] = {...frames[frame], layers};
  return {...doc, frames};
}

function display(canvas: HTMLCanvasElement, doc: DrawingDocument, frame: number) {
  const scale = Math.min(1, 2048 / Math.max(doc.width, doc.height));
  const image = renderDrawing(doc, {preview:true, scale, frame});
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext('2d')?.drawImage(image, 0, 0);
}

export function DrawingCanvas({editor, ink, active, frame}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const pending = useRef(0);
  const [error, report] = useState(false);
  const doc = editor.getDocument();
  const layer = doc.frames[frame].layers[active];
  const apply = (draft: DrawingDocument, stroke: Gesture) =>
    paint(draft.frames[frame].layers[active], stroke.points, {brush:ink, paper:doc.paper, seed:stroke.seed});
  const refresh = (preview?: Gesture) => {
    try {
      const scene = preview ? previewScene(doc, frame, active) : doc;
      if (preview) apply(scene, preview);
      if (canvas.current) display(canvas.current, scene, frame);
      report(false);
    } catch { report(true); }
  };
  const redraw = useEffectEvent(() => refresh());
  useLayoutEffect(() => {
    pending.current = requestAnimationFrame(() => redraw());
    return () => { gesture.current = null; cancelAnimationFrame(pending.current); };
  }, [doc, active, ink, frame]);
  const finish = (e: Input, commit: boolean) => {
    const stroke = gesture.current;
    if (stroke?.id !== e.pointerId) return;
    gesture.current = null;
    cancelAnimationFrame(pending.current);
    if (!commit) return refresh();
    stroke.points.push(point(e, doc));
    try { editor.edit(draft => apply(draft, stroke)); }
    catch { refresh(); report(true); }
  };
  return <div className="artboard">
    <canvas aria-label="Drawing surface" ref={canvas} style={{aspectRatio:doc.width / doc.height}}
      onPointerDown={e => {
        if (gesture.current || e.button !== 0 || !layer.visible || layer.locked) return;
        cancelAnimationFrame(pending.current);
        e.currentTarget.setPointerCapture(e.pointerId);
        gesture.current = {id:e.pointerId, points:[point(e,doc)], seed:Date.now() >>> 0};
        refresh(gesture.current);
      }}
      onPointerMove={e => {
        const stroke = gesture.current;
        if (!stroke || stroke.id !== e.pointerId) return;
        stroke.points.push(point(e,doc));
        cancelAnimationFrame(pending.current);
        pending.current = requestAnimationFrame(() => refresh(stroke));
      }}
      onPointerUp={e => finish(e,true)} onLostPointerCapture={e => finish(e,false)}
      onPointerCancel={e => finish(e,false)}/>
    {error && <p role="alert">Could not draw. Try undoing the last edit.</p>}
    {(!layer.visible || layer.locked) && <p role="status">Choose a visible, unlocked layer to draw.</p>}
  </div>;
}
