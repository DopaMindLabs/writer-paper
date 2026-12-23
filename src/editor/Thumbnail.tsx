import { useEffect, useRef } from 'react';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing } from '@dopamindlabs/writer-paper/drawing/export';

export function Thumbnail({doc,frame=0}:{doc:DrawingDocument;frame?:number}) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const target=ref.current;
    const id=requestAnimationFrame(()=>{
      if (!target) return;
      const scale=240/Math.max(doc.width,doc.height);
      const image=renderDrawing(doc,{scale,frame,preview:true});
      target.width=image.width;
      target.height=image.height;
      target.getContext('2d')?.drawImage(image,0,0);
    });
    return ()=>cancelAnimationFrame(id);
  },[doc,frame]);
  return <canvas aria-hidden="true" ref={ref}/>;
}
