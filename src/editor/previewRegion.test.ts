import { expect, it } from 'vitest';
import { makeFill, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { previewRegion } from './previewRegion';

const desk=new DOMRect(0,0,800,600);
const doc=newCanvas({width:1000,height:750});
const bounds={page:new DOMRect(-400,-100,2000,1500),desk,density:1.5,flipped:false};

it('renders the visible area at device resolution and mirrors the source region when flipped',()=>{
  const front=previewRegion(doc,bounds,0);
  expect(front).toEqual({view:{x:192,y:42,width:416,height:316},scale:3});
  const back=previewRegion(doc,{...bounds,flipped:true},0);
  expect(back).toEqual({view:{...front.view,x:392},scale:3});
});

it('keeps low resolution pages legible at high zoom without allocating the enlarged page',()=>{
  const page=new DOMRect(-2700,-2100,6400,4800);
  const {scale,view}=previewRegion(newCanvas({width:200,height:150}),{...bounds,page,density:2},0);
  expect(view.width).toBeLessThan(80);
  expect(scale*view.width).toBeGreaterThan(1600);
  expect(scale**2*view.width*view.height).toBeLessThanOrEqual(6000001);
});

it('keeps offscreen fill seeds in the rendering and bounds large canvases',()=>{
  const paper=newCanvas({width:6000,height:4500});
  paper.frames[0].layers[0].marks.push(makeFill({x:1,y:1},'#4466aa'));
  const {view,scale}=previewRegion(paper,bounds,0);
  expect(view).toEqual({x:0,y:0,width:6000,height:4500});
  expect(scale*scale*view.width*view.height).toBeCloseTo(6000000);
});

it('uses the entire document at fit and limits the longest raster dimension',()=>{
  expect(previewRegion(doc,{...bounds,page:desk,density:1},0)).toEqual({view:{x:0,y:0,width:1000,height:750},scale:1});
  const banner=newCanvas({width:10000,height:50});
  const page=new DOMRect(0,0,2000,10);
  expect(previewRegion(banner,{...bounds,page,desk:page,density:5},0).scale).toBe(8192/10000);
});
