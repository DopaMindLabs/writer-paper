import { useState, useSyncExternalStore } from 'react';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { PenTool, Pencil, Highlighter, Eraser, Lasso, Hand, Minus, Plus, Maximize,
  Undo2, Redo2, Grid2x2, TextAlignJustify, Square, FingerprintPattern } from '@dopamindlabs/writer-ui/icons';
import { Properties } from './Properties';

const tools = [
  ['pen', PenTool, 'Pen'], ['pencil', Pencil, 'Pencil'], ['highlighter', Highlighter, 'Highlighter'],
  ['eraser', Eraser, 'Eraser'], ['lasso', Lasso, 'Select'], ['hand', Hand, 'Pan'],
] as const;
const guides = [['off', Square, 'Blank'], ['ruled', TextAlignJustify, 'Ruled'], ['grid', Grid2x2, 'Grid']] as const;

export function Toolbar({api}: {api: PaperController}) {
  const s = useSyncExternalStore(fn => api.on('state', fn), () => api.getState());
  const [zoom, setZoom] = useState(() => api.getViewport().zoom);
  const scale = (factor: number) => {
    const v = api.getViewport();
    api.setViewport({...v, zoom: Math.min(256, Math.max(1e-8, v.zoom * factor))});
  };
  return <>
    <div className="bar history">
      <IconButton variant="tool" icon={Undo2} label="Undo" disabled={!s.canUndo} onClick={() => api.undo()}/>
      <IconButton variant="tool" icon={Redo2} label="Redo" disabled={!s.canRedo} onClick={() => api.redo()}/>
    </div>
    <div className="bar instruments" role="group" aria-label="Drawing tools">
      {tools.map(([tool, Icon, label]) => <IconButton variant="tool" key={tool} icon={Icon} label={label}
        active={s.tool === tool} onClick={() => api.setTool(tool)}/>)}
      <i/>
      <IconButton variant="tool" icon={FingerprintPattern} label="Finger drawing" active={s.fingerDrawing}
        onClick={() => api.setFingerDrawing(!s.fingerDrawing)}/>
    </div>
    <Properties api={api} state={s}/>
    <div className="bar guides" role="group" aria-label="Paper style">
      {guides.map(([guide, Icon, label]) => <IconButton variant="tool" key={guide} icon={Icon} label={label}
        active={s.guide === guide} onClick={() => api.setGuide(guide)}/>)}
    </div>
    <div className="bar zoom" ref={() => api.on('viewport', v => setZoom(v.zoom))}>
      <IconButton variant="tool" icon={Minus} label="Zoom out" onClick={() => scale(0.8)}/>
      <button title="Reset zoom" aria-label="Reset zoom" onClick={() => scale(1 / zoom)}>{Math.round(zoom * 100)}%</button>
      <IconButton variant="tool" icon={Plus} label="Zoom in" onClick={() => scale(1.25)}/>
      <i/><IconButton variant="tool" icon={Maximize} label="Fit drawing" onClick={() => api.fitToContent()}/>
    </div>
  </>;
}
