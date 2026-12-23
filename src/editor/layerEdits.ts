import { deleteLayer, duplicateLayer, moveLayer, transform, makeLayer,
  type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { mergeDown } from '@dopamindlabs/writer-paper/drawing/export';
import type { Workspace } from './useWorkspace';

export const layerActions=['Duplicate','Move up','Move down','Flip across','Flip down','Clip to layer below',
  'Merge down','Join marks to layer below','Clear','Delete'];

function arrange(doc:DrawingDocument,index:number,action:string) {
  const frame=doc.frames[0], layer=frame.layers[index];
  if (action==='New layer') {
    frame.layers.push(makeLayer('Layer '+(frame.layers.length+1)));
    return frame.layers.length-1;
  }
  if (layer.locked) throw new Error('Layer locked');
  if (action==='Duplicate') {
    duplicateLayer(frame,index).name+=' copy';
    return index+1;
  }
  if (action==='Move up' || action==='Move down') {
    const next=index+(action==='Move up'?1:-1);
    moveLayer(frame,index,next);
    return next;
  }
  if (action==='Merge down') {
    mergeDown(doc,index);
    return index-1;
  }
  if (action==='Join marks to layer below') {
    const lower=frame.layers[index-1];
    if (!lower || lower.locked) throw new Error('Cannot join');
    lower.marks.push(...layer.marks);
  }
  if (action!=='Delete' && action!=='Join marks to layer below') throw new Error('Unknown action');
  deleteLayer(frame,index);
  return Math.max(0,index-1);
}

export function changeLayer(w:Workspace,action:string) {
  let index=w.active;
  w.edit(doc=>{
    const frame=doc.frames[w.frame], layer=frame.layers[index];
    if (action==='Clear' && !layer.locked) layer.marks=[];
    else if (action==='Clip to layer below') layer.clip=!layer.clip;
    else if (action.startsWith('Flip')) transform(layer,layer.marks.map((_,i)=>i),{
      sx:action==='Flip across'?-1:1,sy:action==='Flip down'?-1:1,origin:{x:doc.width/2,y:doc.height/2},
    });
    else index=arrange({...doc,frames:[frame]},index,action);
  });
  w.pickLayer(index);
  w.start(false);
}
