import type { ControlProps } from './ControlProps.js';
export const BrushFields = ({ api, s, t }: ControlProps) => {
  const b = s.tool;
  if (b !== 'pen' && b !== 'pencil' && b !== 'highlighter') return null;
  return (
    <>
      <input
        type="color"
        title={t.color}
        aria-label={t.color}
        value={s.brushes[b].color}
        onChange={(e) => { api.setBrush(b, { color: e.currentTarget.value }); }}
      />
      <label>
        {t.width}
        <input
          type="range"
          min=".5"
          max="40"
          step=".5"
          title={t.width}
          aria-label={t.width}
          value={s.brushes[b].width}
          onChange={(e) => { api.setBrush(b, { width: e.currentTarget.valueAsNumber }); }}
        />
      </label>
      <label>
        {t.opacity}
        <input
          type="range"
          min=".05"
          max="1"
          step=".05"
          title={t.opacity}
          aria-label={t.opacity}
          value={s.brushes[b].opacity}
          onChange={(e) => { api.setBrush(b, { opacity: e.currentTarget.valueAsNumber }); }}
        />
      </label>
    </>
  );
};
