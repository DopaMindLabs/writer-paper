import { useState, useSyncExternalStore } from 'react';
import { PenTool, Pencil, Highlighter, Eraser, Lasso, Hand, Minus, Plus, Maximize,
  Undo2, Redo2, Trash2, Grid2x2, AlignJustify, Square, Fingerprint, Palette } from 'lucide-react';
import type { PaperController, PaperState } from '@dopamindlabs/writer-paper';
import { usePaper } from '@dopamindlabs/writer-paper/react';
import { Button } from '../components/ui/Button';

const tools = [
  ['pen', PenTool, 'Pen'], ['pencil', Pencil, 'Pencil'], ['highlighter', Highlighter, 'Highlighter'],
  ['eraser', Eraser, 'Eraser'], ['lasso', Lasso, 'Select'], ['hand', Hand, 'Pan'],
] as const;
const guides = [['off', Square, 'Blank'], ['ruled', AlignJustify, 'Ruled'], ['grid', Grid2x2, 'Grid']] as const;
const inks = [
  ['Graphite', '#252820'], ['Vermilion', '#ed714a'], ['Ochre', '#e6ac38'],
  ['Moss', '#408576'], ['Indigo', '#4667b4'], ['Plum', '#945486'],
];

function Properties({api, state}: {api: PaperController; state: PaperState}) {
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

function Toolbar({api}: {api: PaperController}) {
  const s = useSyncExternalStore(fn => api.on('state', fn), () => api.getState());
  const [zoom, setZoom] = useState(() => api.getViewport().zoom);
  const scale = (factor: number) => {
    const v = api.getViewport();
    api.setViewport({...v, zoom: Math.min(256, Math.max(1e-8, v.zoom * factor))});
  };
  return <>
    <div className="bar history">
      <button title="Undo" aria-label="Undo" disabled={!s.canUndo} onClick={() => api.undo()}><Undo2/></button>
      <button title="Redo" aria-label="Redo" disabled={!s.canRedo} onClick={() => api.redo()}><Redo2/></button>
    </div>
    <div className="bar instruments" role="group" aria-label="Drawing tools">
      {tools.map(([tool, Icon, label]) => <button key={tool} title={label} aria-label={label}
        aria-pressed={s.tool === tool} onClick={() => api.setTool(tool)}><Icon/></button>)}
      <i/>
      <button aria-label="Finger drawing" title="Finger drawing" aria-pressed={s.fingerDrawing}
        onClick={() => api.setFingerDrawing(!s.fingerDrawing)}><Fingerprint/></button>
    </div>
    <Properties api={api} state={s}/>
    <div className="bar guides" role="group" aria-label="Paper style">
      {guides.map(([guide, Icon, label]) => <button key={guide} title={label} aria-label={label}
        aria-pressed={s.guide === guide} onClick={() => api.setGuide(guide)}><Icon/></button>)}
    </div>
    <div className="bar zoom" ref={() => api.on('viewport', v => setZoom(v.zoom))}>
      <button title="Zoom out" aria-label="Zoom out" onClick={() => scale(0.8)}><Minus/></button>
      <button title="Reset zoom" aria-label="Reset zoom" onClick={() => scale(1 / zoom)}>{Math.round(zoom * 100)}%</button>
      <button title="Zoom in" aria-label="Zoom in" onClick={() => scale(1.25)}><Plus/></button>
      <i/><button title="Fit drawing" aria-label="Fit drawing" onClick={() => api.fitToContent()}><Maximize/></button>
    </div>
  </>;
}

export function Tools() {
  const api = usePaper();
  return api && <Toolbar api={api}/>;
}
