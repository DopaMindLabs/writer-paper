import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';

/** Canvas text needs repainting once a face used in the visible frame is ready. */
export const loadDrawingFonts = (drawing: DrawingDocument, frame: number, onion?: boolean) => {
  if (!document.fonts) return;
  const frames = onion ? drawing.frames.slice(Math.max(0,frame-1),frame+2) : [drawing.frames[frame]];
  const fonts = new Set<string>();
  for (const { layers } of frames) for (const { marks } of layers) {
    for (const mark of marks) if (mark.kind === 'text') fonts.add(mark.font);
  }
  const pending = [...fonts].map(font => `20px "${font}"`).filter(font => !document.fonts.check(font));
  // A failed face must not prevent a repaint with the other faces that arrived.
  if (pending.length) return Promise.allSettled(pending.map(font => document.fonts.load(font)));
};
