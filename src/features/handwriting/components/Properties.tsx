import type { PaperController, PaperState } from '@dopamindlabs/writer-paper';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { Palette, Trash2 } from '@dopamindlabs/writer-ui/icons';
import { inks } from '@/features/handwriting/data/inks';

export function Properties({api, state}: {api: PaperController; state: PaperState}) {
  const brush = state.tool;
  if (brush === 'lasso') return <div className="bar properties">
    <Button kind="bare" disabled={!state.selection.length} onClick={() => api.deleteSelection()}>
      <Trash2/> Delete selection
    </Button>
  </div>;
  if (brush === 'hand' || brush === 'eraser') return null;
  const { color, width } = state.brushes[brush];
  return <div className="bar properties" role="group" aria-label="Brush settings">
    {inks.map(([name, hex]) => <button key={name} title={name} aria-label={name}
      aria-pressed={color === hex} onClick={() => api.setBrush(brush, { color: hex })}>
      <span style={{background: hex}}/>
    </button>)}
    <label className="custom" title="Custom colour"><Palette/>
      <input type="color" aria-label="Custom colour" value={color}
        onChange={e => api.setBrush(brush, {color: e.target.value})}/>
    </label>
    <i/>
    <input type="range" aria-label="Brush width" min="1" max="32" value={width}
      onChange={e => api.setBrush(brush, {width: e.target.valueAsNumber})}/>
    <output>{width} px</output>
  </div>;
}
