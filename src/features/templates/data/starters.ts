import { newCanvas, starter, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';

const starterNames = ['Blank', 'Squiggle', 'Blot', 'Other half', 'Circles'] as const;
export type StarterName = (typeof starterNames)[number];
const kinds = { Squiggle: 'squiggle', Blot: 'blot', 'Other half': 'half', Circles: 'circles' } as const;

export const starterLayer = (name: Exclude<StarterName, 'Blank'>, { width, height }: DrawingDocument, seed: number) =>
  starter(kinds[name], { x: width, y: height }, seed);

/** Starters are ordinary marks on their own layer, so they can be hidden or erased. */
const starterDrawing = (name: StarterName): DrawingDocument => {
  const doc = newCanvas({ width: 1040, height: 700 });
  if (name === 'Blank') return doc;
  const layer = starterLayer(name, doc, 1);
  const colour = name === 'Circles' ? '#b4bcc6' : '#7f93ab';
  layer.marks = layer.marks.map((mark) => {
    if (mark.kind === 'polygon') return { ...mark, colour, fill: colour };
    return mark.kind === 'line' || mark.kind === 'ellipse' ? { ...mark, colour, width: 6 } : mark;
  });
  doc.frames[0].layers.unshift(layer);
  return doc;
};

export const starterPreviews = starterNames.map(name => ({ name, drawing: starterDrawing(name) }));
