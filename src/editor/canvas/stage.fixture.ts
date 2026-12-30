import { vi } from 'vitest';
import type { DrawingStage as Stage } from '@dopamindlabs/writer-paper/drawing/stage';

export const show = vi.fn<Stage['show']>();
export const showOverlay = vi.fn<Stage['showOverlay']>();

/** Stands in for the Konva stage, which needs a real canvas. */
export class DrawingStage {
  show = show;
  showOverlay = showOverlay;
  pickColour = () => '#4499ff';
  clearCache = vi.fn();
  destroy = vi.fn();
}
