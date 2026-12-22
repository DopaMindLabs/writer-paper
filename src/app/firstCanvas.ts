import { addPicture, makeLayer, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import moth from '../screens/images/moth-half.svg';

export async function firstCanvas() {
  const drawing = newCanvas({width:1160, height:780});
  const image = new Image();
  image.src = moth;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = drawing.width;
  canvas.height = drawing.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(image, 0, 0);
    const frame = drawing.frames[0];
    addPicture(frame, ctx.getImageData(0, 0, drawing.width, drawing.height)).name = 'Moth';
    frame.layers = [frame.layers[1], makeLayer('Ink')];
  }
  return drawing;
}
