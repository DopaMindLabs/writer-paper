import { useEffect, useRef } from 'react';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { loadDrawingFonts } from '@/shared/utils/loadDrawingFonts';
import { renderDrawing } from '@dopamindlabs/writer-paper/drawing/export';

export interface RenderSettings {
  drawing: DrawingDocument;
  /** Width on screen in CSS pixels. */
  width: number;
  frame?: number;
  layer?: number;
  layers?:number[];
  selection?: {layer:number;indices:number[]};
  onion?: boolean;
}

/** Paints a drawing with the engine, then again if a typeface it uses arrives late. */
export const useRendered = ({ drawing, width, frame = 0, layer, layers, selection, onion }: RenderSettings) => {
  const node = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    const draw = () => {
      const canvas = node.current;
      if (!live || !canvas) return;
      const scale = Math.min(4, 2048 / drawing.height, (width * Math.min(2, window.devicePixelRatio)) / drawing.width);
      const image = renderDrawing(drawing, {
        scale, frame, preview: true,
        selection, layers: layer === undefined ? layers : [layer],
        transparent: layer !== undefined,
        onion: onion ? { before: 1, after: 1, opacity: 0.25 } : undefined,
      });
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext('2d')?.drawImage(image, 0, 0);
    };
    draw();
    loadDrawingFonts(drawing, frame, onion)?.then(draw, draw);
    return () => { live = false; };
  }, [drawing, width, frame, layer, layers, selection, onion]);
  return node;
};
