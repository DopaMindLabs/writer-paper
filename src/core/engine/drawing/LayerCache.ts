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
  backdrop: HTMLCanvasElement;
  /** False while a gesture is in progress, so its marks are never kept. */
  keep: boolean;
}

const samplesBackdrop = (mark: Mark) => mark.kind === 'fill' && mark.allLayers;

/** Keeps the pixels of each layer, so that a new stroke only paints itself. */
export class LayerCache {
  private rasters: Raster[] = [];
  private used = new Set<Raster>();
  private view?: View;

  begin(view: View) {
    const previous = this.view;
    if (
      previous?.x !== view.x ||
      previous.y !== view.y ||
      previous.scale !== view.scale ||
      previous.width !== view.width ||
      previous.height !== view.height
    )
      this.clear();
    this.view = view;
    this.used.clear();
  }

  paint(marks: readonly Mark[], { view, backdrop, keep }: PaintOptions) {
    const raster = this.find(marks);
    if (raster?.marks.length === marks.length) {
      this.used.add(raster);
      return raster.surface.getNativeCanvasElement();
    }
    const surface = raster && keep && !this.used.has(raster) ? this.take(raster) : this.copy(view, raster);
    const added = marks.slice(raster?.marks.length ?? 0);
    paintSurface(
      surface,
      added.map((mark) => markNode(mark, backdrop)),
    );
    if (keep && !marks.some(samplesBackdrop)) this.store({ marks, surface });
    return surface.getNativeCanvasElement();
  }

  /** Releases the layers that the last frame did not show. */
  trim() {
    for (const raster of this.rasters) if (!this.used.has(raster)) raster.surface.destroy();
    this.rasters = this.rasters.filter((raster) => this.used.has(raster));
  }

  clear() {
    for (const { surface } of this.rasters) surface.destroy();
    this.rasters = [];
  }

  private find(marks: readonly Mark[]) {
    return this.rasters
      .filter((r) => r.marks.length <= marks.length && r.marks.every((m, i) => m === marks[i]))
      .sort((a, b) => b.marks.length - a.marks.length)
      .at(0);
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

  private take(raster: Raster) {
    this.rasters = this.rasters.filter((r) => r !== raster);
    return raster.surface;
  }

  private store(raster: Raster) {
    const { width, height } = raster.surface.getCanvas();
    if ((this.rasters.length + 1) * width * height > maxPixels) return;
    this.rasters.push(raster);
    this.used.add(raster);
  }
}
