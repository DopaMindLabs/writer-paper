import { useSyncExternalStore } from 'react';
import type { PaperController, PaperState } from '../index.js';
import type { PaperToolbarProps, ToolbarAction } from './types.js';
import { ViewControls } from './ViewControls.js';
import { DrawingControls } from './DrawingControls.js';
const labels: Record<ToolbarAction, string> = {
  pen: 'Pen',
  pencil: 'Pencil',
  highlighter: 'Highlighter',
  eraser: 'Eraser',
  lasso: 'Lasso',
  hand: 'Hand',
  off: 'Blank',
  grid: 'Grid',
  ruled: 'Ruled',
  undo: 'Undo',
  redo: 'Redo',
  fit: 'Fit ink',
  resetZoom: '100%',
  color: 'Colour',
  width: 'Width',
  opacity: 'Opacity',
  fingerDrawing: 'Finger drawing',
  deleteSelection: 'Delete selection',
};
export const Controls = ({
  api,
  translations,
}: {
  api: PaperController;
  translations: PaperToolbarProps['labels'];
}) => {
  const subscribe = (fn: () => void) => api.on('state', fn);
  const s: PaperState = useSyncExternalStore(
    subscribe,
    () => api.getState(),
    () => api.getState(),
  );
  const t = { ...labels, ...translations };
  return (
    <div data-paper-tools={s.theme} role="group" aria-label="Paper">
      {!s.readOnly && <DrawingControls api={api} s={s} t={t} />}
      <ViewControls api={api} s={s} t={t} />
    </div>
  );
};
