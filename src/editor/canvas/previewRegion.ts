import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';

interface Bounds {
  page: DOMRect;
  desk: DOMRect;
  flipped: boolean;
  density: number;
}

// Leave a little bleed for antialiasing and brush tips at the edge of the viewport.
function interval(range:[number,number], length:number, ratio:number) {
  const offset = Math.max(0, Math.floor((range[0]-16)/ratio));
  const limit = Math.min(length, Math.ceil((range[1]+16)/ratio));
  return {offset, length:limit - offset};
}

/** The paper can be eight times the screen. Only allocate pixels for the visible part. */
export function previewRegion(doc:DrawingDocument, bounds:Bounds, frame:number) {
  const {page,desk,flipped,density}=bounds;
  const {width,height}=doc;
  const full={x:0,y:0,width,height};
  const ratio=page.width/width || 1;
  // A flood may start offscreen and flow around an obstacle outside the viewport.
  const flood=doc.frames[frame].layers.some(layer=>layer.visible && layer.marks.some(mark=>mark.kind==='fill'));
  const horizontal=interval([desk.left-page.left,desk.right-page.left],width,ratio);
  const vertical=interval([desk.top-page.top,desk.bottom-page.top],height,ratio);
  const crop=!flood && horizontal.length>0 && vertical.length>0;
  const view=crop ? {
    x:flipped ? width-horizontal.offset-horizontal.length : horizontal.offset,
    y:vertical.offset, width:horizontal.length, height:vertical.length,
  } : full;
  const native=Math.min(1,2048/Math.max(width,height));
  const requested=Math.max(native,ratio*density);
  // Bound memory independently of page size, zoom and screen density.
  const scale=Math.min(requested,8192/Math.max(view.width,view.height), Math.sqrt(6000000/(view.width*view.height)));
  return {view,scale};
}
