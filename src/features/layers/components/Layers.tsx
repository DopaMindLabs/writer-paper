import { useState } from 'react';
import { newCanvas, placeElement, saveElement, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { LayersPanel } from './LayersPanel';
import { ElementsPanel } from './ElementsPanel';
import { Notice } from '@/shared/components/controls/Notice';
import { box } from '@/editor/gestures';
import { writeElements } from '@/features/layers/services/elements';
import type { Workspace } from '@/editor/useWorkspace';

function selectionMask({ids,layer}:Workspace) {
  if (!ids.length) return;
  const {x,y,w,h}=box(ids.map(i=>layer.marks[i]));
  return [{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];
}

export const Layers = ({w}:{readonly w:Workspace}) => {
  const [error,report]=useState('');
  const place=(item:DrawingDocument)=>{
    try {
      w.edit(doc=>placeElement(doc.frames[w.frame],item.frames[0].layers));
      w.pickLayer(w.doc.frames[w.frame].layers.length);
      w.start(false);
      w.close();
    } catch { report('Could not place this element'); }
  };
  const save=()=>{
    const {width,height,frames}=w.doc;
    const item=newCanvas({width,height,background:'transparent'});
    item.frames[0].layers=saveElement(frames[w.frame],[w.active]);
    const next=[item,...w.elements];
    try {
      writeElements(w.storage,next);
      w.setElements(next);
      report('');
    } catch { report('Could not save this element'); }
  };
  return <LayersPanel selection={selectionMask(w)} drawing={w.doc} frame={w.frame} selected={w.active} onSelect={w.pickLayer}
    onEdit={w.edit} onClose={w.close} onChangeLayers={()=>w.start(false)}
    panel={w.panel==='elements'?'Elements':'Layers'} onPanel={name=>w.open(name==='Layers'?'layers':'elements')}
    onPicture={()=>w.open('picture')}
    elements={<>
      {error && <Notice message={error} action={{label:'Dismiss',run:()=>report('')}}/>}
      <ElementsPanel elements={w.elements} onPlace={place} onSave={save}/>
    </>}/>;
};
