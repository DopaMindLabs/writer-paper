import Konva from 'konva';

export interface View {
  x: number;
  y: number;
  /** Size in pixels. */
  width: number;
  height: number;
  /** Pixels for each drawing unit. */
  scale: number;
}

/** A Konva layer outside a stage. Its pixels stay when more nodes are painted. */
export const createSurface = ({ width, height }: Pick<View, 'width' | 'height'>) => {
  const surface = new Konva.Layer({ listening: false, clearBeforeDraw: false });
  surface.getCanvas().setPixelRatio(1);
  surface.getCanvas().setSize(width, height);
  return surface;
};

export const showView = (surface: Konva.Layer, { x, y, scale }: View) =>
  surface.setAttrs({ x: -x * scale, y: -y * scale, scaleX: scale, scaleY: scale });

export const paintSurface = (surface: Konva.Layer, nodes: (Konva.Group | Konva.Shape)[]) => {
  if (!nodes.length) return;
  try {
    surface.add(...nodes);
    surface.draw();
  } finally {
    // Keep the pixels. Konva holds every shape in its hit registry until destroyed.
    surface.destroyChildren();
  }
};
