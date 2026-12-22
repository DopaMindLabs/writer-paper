import type { ControlProps } from './ControlProps.js';
export const ViewControls = ({ api, s, t }: ControlProps) => {
  const view = (scale?: number) => {
    const v = api.getViewport();
    api.setViewport({ ...v, zoom: scale ? Math.min(256, Math.max(1e-8, v.zoom * scale)) : 1 });
  };
  const move = (dx: number, dy: number) => {
    if (s.selection.length && !s.readOnly) api.moveSelection(dx, dy);
    else {
      const v = api.getViewport();
      api.setViewport({ ...v, x: v.x + (dx * 5) / v.zoom, y: v.y + (dy * 5) / v.zoom });
    }
  };
  return (
    <>
      <button type="button" aria-label="Zoom out" onClick={() => { view(0.8); }}>
        −
      </button>
      <button type="button" onClick={() => { view(); }}>
        {t.resetZoom}
      </button>
      <button type="button" aria-label="Zoom in" onClick={() => { view(1.25); }}>
        +
      </button>
      <button type="button" onClick={() => { api.fitToContent(); }}>
        {t.fit}
      </button>
      {(
        [
          ['left', -1, 0, '←'],
          ['up', 0, -1, '↑'],
          ['down', 0, 1, '↓'],
          ['right', 1, 0, '→'],
        ] as const
      ).map(([name, x, y, icon]) => (
        <button
          type="button"
          key={name}
          onClick={() => { move(x * 8, y * 8); }}
          aria-label={(s.selection.length ? 'Move selection ' : 'Pan ') + name}
        >
          {icon}
        </button>
      ))}
    </>
  );
};
