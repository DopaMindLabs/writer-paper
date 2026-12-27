import Konva from 'konva';
import { check } from './PaperError.js';
import { context } from './canvas.js';
import { hex } from './colour.js';
import { LayerCache } from './LayerCache.js';
import { markNode } from './markNode.js';
import { marksSchema, type Coord, type DrawingDocument, type Mark } from './model.js';
import { renderScene, viewOf, type RenderOptions } from './render.js';
import { showView, type View } from './surface.js';

const outline = { stroke: '#4677ad', strokeWidth: 2, strokeScaleEnabled: false, dash: [6, 4] };

export interface StageOverlay {
  /** New ink, shown above the drawing until it is saved. */
  marks?: Mark[];
  selection?: { x: number; y: number; width: number; height: number };
  lasso?: readonly Coord[];
}

/** Shows a drawing in an element. The canvas fills the element at any CSS size. */
export class DrawingStage {
  private readonly stage: Konva.Stage;
  private readonly page = new Konva.Layer({ listening: false });
  private readonly overlay = new Konva.Layer({ listening: false });
  private readonly cache = new LayerCache();
  private view?: View;

  constructor(container: HTMLDivElement) {
    this.stage = new Konva.Stage({ container, listening: false });
    this.stage.add(this.page, this.overlay);
    for (const layer of this.stage.getLayers()) layer.getCanvas().setPixelRatio(1);
  }

  /** Pass `inProgress` while a gesture changes the drawing, so its pixels are not kept. */
  show(
    drawing: DrawingDocument,
    { inProgress = false, ...options }: RenderOptions & { inProgress?: boolean } = {},
  ) {
    const image = renderScene(
      drawing,
      { ...options, preview: true },
      { cache: this.cache, keep: !inProgress },
    );
    this.view = viewOf(drawing, options);
    this.resize(this.view);
    this.page.destroyChildren();
    this.page.add(new Konva.Image({ image }));
    this.page.draw();
    this.showOverlay({});
  }

  showOverlay({ marks = [], selection, lasso }: StageOverlay) {
    const { overlay, page, view } = this;
    check(view, 'RENDER_FAILED', 'Show a drawing first');
    const ink = marksSchema.safeParse(marks);
    check(ink.success, 'INVALID_DOCUMENT', 'Invalid overlay');
    overlay.destroyChildren();
    showView(overlay, view);
    for (const mark of ink.data)
      if (!mark.hidden) overlay.add(markNode(mark, page.getNativeCanvasElement()));
    if (selection) overlay.add(new Konva.Rect({ ...selection, ...outline }));
    if (lasso)
      overlay.add(new Konva.Line({ points: lasso.flatMap(({ x, y }) => [x, y]), ...outline }));
    overlay.draw();
  }

  /** Reads the colour at a point of the drawing. */
  pickColour({ x, y }: Coord) {
    check(this.view, 'RENDER_FAILED', 'Show a drawing first');
    const { scale } = this.view;
    const ctx = context(this.page.getNativeCanvasElement());
    const [r, g, b] = ctx.getImageData(
      (x - this.view.x) * scale,
      (y - this.view.y) * scale,
      1,
      1,
    ).data;
    return hex([r, g, b]);
  }

  /** Paints every mark again on the next show, for example after a font has loaded. */
  clearCache() {
    this.cache.clear();
  }

  destroy() {
    this.cache.clear();
    this.stage.destroy();
  }

  private resize({ width, height }: View) {
    if (this.stage.width() === width && this.stage.height() === height) return;
    this.stage.size({ width, height });
    const elements = [
      this.stage.getContent(),
      ...this.stage.getLayers().map((layer) => layer.getNativeCanvasElement()),
    ];
    for (const { style } of elements) {
      style.width = '100%';
      style.height = '100%';
    }
  }
}
