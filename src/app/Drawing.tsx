import { useState } from 'react';
import { Surface } from '../workspace/Surface';
import { useWorkspace, type DrawingProps, type Workspace } from '../editor/useWorkspace';
import { EditorHeader } from '../editor/EditorHeader';
import { CanvasBars } from '../editor/CanvasBars';
import { CanvasOptions } from '../editor/CanvasOptions';
import { CanvasPanels } from '../editor/CanvasPanels';
import { FocusSession } from '../editor/FocusSession';
import { StartCanvas } from '../editor/StartCanvas';
import { Frames } from '../editor/Frames';
import { DrawingCanvas } from './DrawingCanvas';
import './drawing.css';

function starters(w:Workspace) {
  if (w.full || w.focus || w.flipbook || (w.painting && w.props.item.welcome)) return;
  if (w.props.item.welcome || (w.device!=='tablet' && w.starting && w.settings.tool==='brush')) return <StartCanvas w={w}/>;
}

function messages(w:Workspace) {
  const {status,item,select}=w.props;
  return <>
    {status==='Save failed' && <div role="alert">
      Could not save on this device.
      <button onClick={()=>select(item)}>Try again</button>
      <button onClick={()=>w.open('export')}>Export backup</button>
    </div>}
    {w.warning && <p role="alert">{w.warning}</p>}
  </>;
}

export function Drawing(props:DrawingProps) {
  const w = useWorkspace(props);
  // The prompt disappears on contact. Its removal must not change the stroke coordinates.
  const [openedOnExample] = useState(Boolean(props.item.welcome));
  return <Surface theme="system" touch={w.device!=='desktop'}>
    <main className="drawing" data-welcome={props.item.welcome} data-example={openedOnExample}
      data-device={w.device} data-hand={w.prefs.hand} data-full={w.full}>
      {!w.full && !w.focus && <EditorHeader w={w}/>}
      {w.focus && <FocusSession plan={w.focus} busy={w.painting} end={()=>w.concentrate(null)}/>}
      {messages(w)}
      <section className="desk">
        <DrawingCanvas w={w}/>
        <CanvasBars w={w}/>
        {!w.full && <CanvasOptions w={w}/>}
        {starters(w)}
      </section>
      {w.flipbook && !w.focus && !w.full && <Frames w={w}/>}
      <CanvasPanels w={w}/>
    </main>
  </Surface>;
}
