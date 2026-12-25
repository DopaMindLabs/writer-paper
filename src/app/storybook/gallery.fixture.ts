import { addPicture, makeLayer, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import type { Page } from '@/core/storage/pages';
import { bird, cell } from './samples.fixture';

const pictures = [
  ['Pyramidal cell', '', 0, 'Thesis figures', ['anatomy','thesis']],
  ['Cortex slide', 'micro.jpg', 1, 'Thesis figures', ['anatomy','thesis']],
  ['Corner building', 'street.svg', 1, 'Field sketches', ['field work']],
  ['Jellyfish', 'jelly.svg', 3, undefined, ['to finish']],
  ['Twelve-fold study', 'mandala.svg', 5, undefined, []],
  ['Bird in flight', '', 7, 'Flipbooks', ['to finish']],
  ['Cell in slices', 'stack-cut.svg', 9, 'Thesis figures', []],
  ['Hills at dusk', 'hills.svg', 10, 'Field sketches', ['field work']],
  ['Fern, field sketch', 'fern.svg', 12, 'Field sketches', ['field work']],
  ['Mug, scanned', 'mug.svg', 19, undefined, ['to finish']],
] as const;

// Load the gallery examples as picture layers. Opening a tile gives the same document
// to the editor, with a separate ink layer and no writes to the user's library.
async function study(file:string) {
  const image=new Image();
  image.src='screens/images/'+file;
  await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=640;
  canvas.height=Math.round(640*image.naturalHeight/image.naturalWidth);
  const context=canvas.getContext('2d');
  if (!context) throw new Error('Gallery images need a drawing surface');
  context.drawImage(image,0,0,canvas.width,canvas.height);
  const {width,height}=canvas;
  const doc=newCanvas({width,height});
  const frame=doc.frames[0];
  frame.layers=[];
  addPicture(frame,context.getImageData(0,0,width,height)).name='Picture';
  frame.layers.push(makeLayer('Ink'));
  return doc;
}

export async function gallery():Promise<Page[]> {
  const now=new Date();
  return Promise.all(pictures.map(async ([title,file,days,album,tags],index)=>{
    const date=new Date(now);
    date.setDate(now.getDate()-days);
    return {title,album,tags:[...tags],id:'art-'+index,modified:date.getTime()-index,
      paper:file?await study(file):index===0?cell():bird()};
  }));
}
