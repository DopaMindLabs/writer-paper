export const fit = { zoom: 1, x: 0, y: 0, flipped: false };
const clamp = (zoom: number) => Math.min(8, Math.max(0.1, zoom));
export const zoomIn = (zoom: number) => clamp(zoom * 1.25);
export const zoomOut = (zoom: number) => clamp(zoom / 1.25);

// The anchor is in screen pixels from the centre of the desk.
export function zoomAt(view: typeof fit, amount: number, anchor = { x: 0, y: 0 }) {
  const zoom = clamp(amount);
  if (zoom === view.zoom) return view;
  const ratio = zoom / view.zoom;
  return {
    ...view, zoom,
    x: anchor.x + (view.x - anchor.x) * ratio,
    y: anchor.y + (view.y - anchor.y) * ratio,
  };
}
