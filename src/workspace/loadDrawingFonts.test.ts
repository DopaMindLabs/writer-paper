import { makeText, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { expect, it, vi } from 'vitest';
import { loadDrawingFonts } from './loadDrawingFonts';

it('waits for other visible typefaces when one request fails', async () => {
  const drawing = newCanvas();
  const at = { x: 10, y: 30 };
  drawing.frames[0].layers[0].marks.push(
    makeText('One', at, {font:'Caveat'}),
    makeText('Two', at, {font:'Geist'}),
    makeText('Three', at, {font:'Geist'}),
  );
  const load = vi.fn().mockRejectedValueOnce(new Error('Unavailable')).mockResolvedValueOnce([]);
  Object.defineProperty(document, 'fonts', {value:{check:() => false, load}, configurable:true});
  try {
    const results = await loadDrawingFonts(drawing, 0);
    expect(results).toMatchObject([{status:'rejected'}, {status:'fulfilled'}]);
    expect(load).toHaveBeenCalledTimes(2);
  } finally {
    Reflect.deleteProperty(document, 'fonts');
  }
});
