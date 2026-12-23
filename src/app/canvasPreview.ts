import { makeLayer, transform, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing, renderOverlay } from '@dopamindlabs/writer-paper/drawing/export';
import { box, draw, type Stroke } from '../editor/gestures';
import { previewRegion } from '../editor/previewRegion';
import type { Workspace } from '../editor/useWorkspace';

export function apply(doc: DrawingDocument, stroke:Stroke, w:Workspace) {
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

// Source-over ink on the front layer can be previewed over the finished frame.
// Effects, erasing and clipping need the original layer pixels and compositing order.
function overlay(w:Workspace, stroke:Stroke) {
  const {layer,settings,doc} = w;
  if (w.active !== doc.frames[w.frame].layers.length-1 || layer.blend !== 'source-over' ||
    layer.opacity !== 1 || layer.alphaLock || layer.clip || layer.mask || layer.adjust ||
    !['brush','shapes','text'].includes(settings.tool) || ['erase','smudge','glow'].includes(String(settings.ink.tip))) return;
  const ink = makeLayer('Preview');
  draw(ink,stroke,{settings,paper:doc.paper});
  return ink.marks;
}

function show(canvas:HTMLCanvasElement,image:HTMLCanvasElement) {
  if (canvas.width !== image.width) canvas.width = image.width;
  if (canvas.height !== image.height) canvas.height = image.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.resetTransform();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(image,0,0);
  return ctx;
}

export function paperBounds(canvas:HTMLCanvasElement) {
  return (canvas.parentElement ?? canvas).getBoundingClientRect();
}

export function previewFrame(w:Workspace, surface:HTMLCanvasElement) {
  const page = paperBounds(surface);
  const {view,scale} = previewRegion(w.doc,{
    page,desk:surface.closest('.artboard')?.getBoundingClientRect() ?? page,
    flipped:w.view.flipped,density:window.devicePixelRatio,
  },w.frame);
  const options = {preview:true,scale,view,frame:w.frame,
    onion:w.onion && w.flipbook ? {before:1,after:1,opacity:0.25} : undefined};
  const base = renderDrawing(scene(w),options);
  Object.assign(surface.style,{
    left:view.x/w.doc.width*100+'%', top:view.y/w.doc.height*100+'%',
    width:view.width/w.doc.width*100+'%', height:view.height/w.doc.height*100+'%',
  });
  const display = (image:HTMLCanvasElement) => {
    const ctx = show(surface,image);
    ctx.translate(-view.x*scale,-view.y*scale);
    return ctx;
  };
  return (current:Workspace, stroke?:Stroke) => {
    const ink = stroke && overlay(current,stroke);
    if (ink) {
      renderOverlay(display(base),ink,{scale});
      return;
    }
    const doc = stroke ? scene(current,stroke) : current.doc;
    const ctx = display(stroke ? renderDrawing(doc,options) : base);
    if (current.settings.tool === 'select') selectionOutline(ctx,current,{doc,stroke,scale});
  };
}

function selectionOutline(ctx:CanvasRenderingContext2D,w:Workspace,
  {doc,stroke,scale}:{doc:DrawingDocument;stroke?:Stroke;scale:number}) {
  ctx.save();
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
  ctx.restore();
}
