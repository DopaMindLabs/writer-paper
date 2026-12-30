import type Konva from 'konva';
import { context } from './canvas.js';
import { markNode } from './markNode.js';
import type { Mark } from './model.js';
import { createSurface, paintSurface, showView, type View } from './surface.js';

// Tablets limit canvas memory. This is eight full previews, or 192 MB.
const maxPixels = 48_000_000;

interface Raster {
  marks: readonly Mark[];
  surface: Konva.Layer;
}
interface PaintOptions {
  view: View;
  backdrop?: HTMLCanvasElement;
  /** False while a gesture is in progress, so its marks are never kept. */
  keep: boolean;
}

export const samplesBackdrop = (mark: Mark) => mark.kind === 'fill' && mark.allLayers;

/** Keeps the pixels of each layer, so that a new stroke only paints itself. */
export class LayerCache {
  private readonly rasters = new Set<Raster>();
  private readonly used = new Set<Raster>();
  private view?: View;

  begin(view: View) {
    const previous = this.view;
    this.view = view;
    this.used.clear();
    if (
      previous?.x !== view.x ||
      previous.y !== view.y ||
      previous.scale !== view.scale ||
      previous.width !== view.width ||
      previous.height !== view.height
    )
      this.trim();
  }

  paint(marks: readonly Mark[], { view, backdrop, keep }: PaintOptions) {
    const raster = this.find(marks);
    if (raster?.marks.length === marks.length) {
      this.used.add(raster);
      return raster.surface.getNativeCanvasElement();
    }
    const reuse = raster && keep && !this.used.has(raster);
    const surface = reuse ? raster.surface : this.copy(view, raster);
    if (reuse) this.rasters.delete(raster);
    const added = marks.slice(raster?.marks.length ?? 0);
    paintSurface(
      surface,
      added.map((mark, i) => markNode(mark, { backdrop, empty: !raster && i === 0 })),
    );
    if (keep && !marks.some(samplesBackdrop)) this.store({ marks, surface });
    return surface.getNativeCanvasElement();
  }

  /** Releases the layers that the last frame did not show. */
  trim() {
    for (const raster of this.rasters) {
      if (this.used.has(raster)) continue;
      raster.surface.destroy();
      this.rasters.delete(raster);
    }
  }

  clear() {
    this.used.clear();
    this.trim();
  }

  private find(marks: readonly Mark[]) {
    let best: Raster | undefined;
    for (const raster of this.rasters) {
      const prefix = raster.marks;
      if (prefix.length > marks.length || (best && prefix.length <= best.marks.length)) continue;
      if (!prefix.every((mark, i) => mark === marks[i])) continue;
      if (prefix.length === marks.length) return raster;
      best = raster;
    }
    return best;
  }

  private copy(view: View, raster?: Raster) {
    const surface = createSurface(view);
    if (raster) {
      const image = raster.surface.getNativeCanvasElement();
      context(surface.getNativeCanvasElement()).drawImage(image, 0, 0);
      this.used.add(raster);
    }
    return showView(surface, view);
  }

  private store(raster: Raster) {
    const { width, height } = raster.surface.getCanvas();
    if ((this.rasters.size + 1) * width * height > maxPixels) return;
    this.rasters.add(raster);
    this.used.add(raster);
  }
}
