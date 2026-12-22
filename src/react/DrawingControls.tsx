import type { ControlProps } from './ControlProps.js';
import type { Tool, Guide } from '../index.js';
import { BrushFields } from './BrushFields.js';
const instruments: Tool[] = ['pen', 'pencil', 'highlighter', 'eraser', 'lasso', 'hand'];
const backgrounds: Guide[] = ['off', 'ruled', 'grid'];
export const DrawingControls = ({ api, s, t }: ControlProps) => (
  <>
    {instruments.map((tool) => (
      <button
        type="button"
        key={tool}
        aria-pressed={s.tool === tool}
        onClick={() => { api.setTool(tool); }}
      >
        {t[tool]}
      </button>
    ))}
    <BrushFields api={api} s={s} t={t} />
    <button
      type="button"
      aria-pressed={s.fingerDrawing}
      onClick={() => { api.setFingerDrawing(!s.fingerDrawing); }}
    >
      {t.fingerDrawing}
    </button>
    <button type="button" disabled={!s.canUndo} onClick={() => api.undo()}>
      {t.undo}
    </button>
    <button type="button" disabled={!s.canRedo} onClick={() => api.redo()}>
      {t.redo}
    </button>
    {!!s.selection.length && (
      <button type="button" onClick={() => { api.deleteSelection(); }}>
        {t.deleteSelection}
      </button>
    )}
    {backgrounds.map((g) => (
      <button type="button" key={g} aria-pressed={s.guide === g} onClick={() => { api.setGuide(g); }}>
        {t[g]}
      </button>
    ))}
  </>
);
