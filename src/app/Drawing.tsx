import { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, Unlock, Plus, Redo2, Undo2, Trash2 } from 'lucide-react';
import { brush, brushNames, createDrawing, deleteLayer, makeLayer,
  type DrawingDocument, type Paper } from '@dopamindlabs/writer-paper/drawing';
import { DrawingCanvas } from './DrawingCanvas';
import './drawing.css';

type Props = { initial: DrawingDocument; frame?: number; save: (doc: DrawingDocument, frame: number) => void };
const papers: Paper['style'][] = ['blank', 'dots', 'ruled', 'grid'];
const label = (name: string) => name.replace(/[A-Z]/g, c => ' ' + c.toLowerCase());

export function Drawing({initial, save, frame = 0}: Props) {
  const [editor] = useState(() => createDrawing(initial));
  const [index, select] = useState(0);
  const [ink, change] = useState(() => brush('fountain'));
  useEffect(() => editor.subscribe(({drawing}) => save(drawing, frame)), [editor, save, frame]);
  const layers = initial.frames[frame].layers;
  const active = Math.min(index, layers.length - 1);
  const layer = layers[active];
  const toggle = (key: 'visible' | 'locked') => editor.edit(doc => {
    doc.frames[frame].layers[active][key] = !layer[key];
  });
  return <div className="drawing">
    <div className="drawing-tools" role="group" aria-label="Painting tools">
      <button aria-label="Undo" disabled={!editor.canUndo} onClick={() => editor.undo()}><Undo2/></button>
      <button aria-label="Redo" disabled={!editor.canRedo} onClick={() => editor.redo()}><Redo2/></button>
      <select aria-label="Brush" value={ink.name} onChange={e =>
        change(brush(brushNames[e.target.selectedIndex], {colour:ink.colour}))}>
        {brushNames.map(name => <option key={name} value={name}>{label(name)}</option>)}
      </select>
      <input type="color" aria-label="Ink colour" value={ink.colour}
        onChange={e => change({...ink, colour:e.target.value})}/>
      <input type="range" aria-label="Width" min="1" max="100" step="0.5" value={ink.width}
        onChange={e => change({...ink, width:e.target.valueAsNumber})}/>
      <output>{ink.width} px</output>
      <select aria-label="Paper style" value={initial.paper.style} onChange={e =>
        editor.edit(doc => { doc.paper.style = papers[e.target.selectedIndex]; })}>
        {papers.map(name => <option key={name}>{name}</option>)}
      </select>
    </div>
    <DrawingCanvas editor={editor} ink={ink} active={active} frame={frame}/>
    <div className="drawing-tools" role="group" aria-label="Layers">
      {initial.frames.length > 1 && <select aria-label="Frame" value={frame} onChange={e => {
        select(0);
        save(initial, e.target.selectedIndex);
      }}>
        {initial.frames.map((_,i) => <option key={i} value={i}>Frame {i+1}</option>)}
      </select>}
      <select aria-label="Active layer" value={active} onChange={e => select(Number(e.target.value))}>
        {layers.map((l,i) => <option key={i} value={i}>{i+1} · {l.name}</option>)}
      </select>
      <button aria-label="Add layer" disabled={layers.length === 256} onClick={() => {
        editor.edit(doc => { doc.frames[frame].layers.push(makeLayer('Layer ' + String(layers.length + 1))); });
        select(layers.length);
      }}><Plus/></button>
      <button aria-label="Layer visible" aria-pressed={layer.visible} onClick={() => toggle('visible')}>
        {layer.visible ? <Eye/> : <EyeOff/>}</button>
      <button aria-label="Layer locked" aria-pressed={layer.locked} onClick={() => toggle('locked')}>
        {layer.locked ? <Lock/> : <Unlock/>}</button>
      <button aria-label="Delete layer" disabled={layer.locked || layers.length === 1}
        onClick={() => editor.edit(doc => deleteLayer(doc.frames[frame], active))}><Trash2/></button>
    </div>
  </div>;
}
