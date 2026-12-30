import { useState } from 'react';
import { addPicture, makeLayer, scanSketch, type Pixels } from '@dopamindlabs/writer-paper/drawing';
import { readPicture } from '@dopamindlabs/writer-paper/drawing/export';
import { FileInputTrigger } from '@dopamindlabs/writer-ui/FileInputTrigger';
import { Action } from '@/shared/components/controls/Action';
import { Chips } from '@/shared/components/controls/Chips';
import type { Workspace } from '@/editor/useWorkspace';

const modes = ['Trace','Annotate','Image','Scan a sketch'] as const;
type Mode = typeof modes[number];
function place(w:Workspace, pixels:Pixels, mode:Mode) {
  const {width,height} = pixels;
  const image = mode === 'Scan a sketch' ? scanSketch(pixels,[
    {x:0,y:0},{x:width-1,y:0},{x:width-1,y:height-1},{x:0,y:height-1},
  ],{clean:true,monochrome:true}) : pixels;
  const scale = Math.min(w.doc.width/width,w.doc.height/height);
  const trace = mode === 'Trace';
  w.edit(doc => {
    const frame = doc.frames[w.frame];
    if (w.props.item.welcome) frame.layers = [];
    addPicture(frame,image,{width:width*scale,height:height*scale,locked:mode !== 'Image',
      at:{x:(doc.width-width*scale)/2,y:(doc.height-height*scale)/2},
      purpose:trace ? 'trace' : mode === 'Annotate' ? 'annotate' : 'image'});
    frame.layers.push(makeLayer('Ink'));
  });
  w.pickLayer(w.editor.getDocument().frames[w.frame].layers.length-1);
  w.start(false);
  w.tool(mode === 'Annotate' ? 'annotate' : 'brush');
  w.close();
}

export function Picture({w,initial}:{w:Workspace; initial:Mode}) {
  const [mode, choose] = useState(initial);
  const [error, report] = useState(false);
  return (
    <div className="space-y-4 p-5">
      <Chips label="Use picture to" value={mode} options={modes} onChange={choose}/>
      <FileInputTrigger accept="image/*" aria-label="Choose picture" onPick={([file]) => {
        readPicture(file).then(image => place(w, image, mode)).catch(() => report(true));
      }}>
        {(open) => <Action onClick={open}>Choose picture</Action>}
      </FileInputTrigger>
      {error && <p role="alert">Could not add that picture. Try a smaller image.</p>}
    </div>
  );
}
