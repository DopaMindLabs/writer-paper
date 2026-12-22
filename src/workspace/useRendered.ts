import { useEffect, useRef } from 'react';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing } from '@dopamindlabs/writer-paper/drawing/export';

export interface RenderSettings {
  drawing: DrawingDocument;
  /** Width on screen in CSS pixels. */
  width: number;
  frame?: number;
  layer?: number;
  selection?: {layer:number;indices:number[]};
  onion?: boolean;
}

const fontsIn = (drawing: DrawingDocument) => new Set(
  drawing.frames.flatMap(({ layers }) => layers.flatMap(({ marks }) => marks))
    .flatMap((mark) => (mark.kind === 'text' ? [mark.font] : [])),
);

/** Paints a drawing with the engine, then again if a typeface it uses arrives late. */
export const useRendered = ({ drawing, width, frame = 0, layer, selection, onion }: RenderSettings) => {
  const node = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    const draw = () => {
      const canvas = node.current;
      if (!live || !canvas) return;
      const scale = Math.min(4, 2048 / drawing.height, (width * Math.min(2, window.devicePixelRatio)) / drawing.width);
      const image = renderDrawing(drawing, {
        scale, frame, preview: true,
        selection, layers: layer === undefined ? undefined : [layer],
        transparent: layer !== undefined,
        onion: onion ? { before: 1, after: 1, opacity: 0.25 } : undefined,
      });
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext('2d')?.drawImage(image, 0, 0);
    };
    draw();
    const fonts = [...fontsIn(drawing)].map((font) => `20px "${font}"`)
      .filter((font) => document.fonts && !document.fonts.check(font));
    if (fonts.length) Promise.all(fonts.map((font) => document.fonts.load(font))).then(draw, () => undefined);
    return () => { live = false; };
  }, [drawing, width, frame, layer, selection, onion]);
  return node;
};
