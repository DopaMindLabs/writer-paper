import { newCanvas, starter, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';

export const starterNames = ['Blank', 'Squiggle', 'Blot', 'Other half', 'Circles'] as const;
export type StarterName = (typeof starterNames)[number];
const kinds = { Squiggle: 'squiggle', Blot: 'blot', 'Other half': 'half', Circles: 'circles' } as const;

export const canvasSize = { width: 1040, height: 700 };

/** Starters are ordinary marks on their own layer, so they can be hidden or erased. */
export const starterDrawing = (name: StarterName, seed = 1): DrawingDocument => {
  const doc = newCanvas(canvasSize);
  if (name === 'Blank') return doc;
  const layer = starter(kinds[name], { x: canvasSize.width, y: canvasSize.height }, seed);
  const colour = name === 'Circles' ? '#b4bcc6' : '#7f93ab';
  layer.marks = layer.marks.map((mark) => {
    if (mark.kind === 'polygon') return { ...mark, colour, fill: colour };
    return mark.kind === 'line' || mark.kind === 'ellipse' ? { ...mark, colour, width: 6 } : mark;
  });
  doc.frames[0].layers.unshift(layer);
  return doc;
};

export const starterPreviews = Object.fromEntries(
  starterNames.map((name) => [name, starterDrawing(name)]),
) as Record<StarterName, DrawingDocument>;
