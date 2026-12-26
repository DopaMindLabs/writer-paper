import { useState } from 'react';
import { Surface } from '@/shared/components/Surface';
import { useWorkspace, type DrawingProps, type Workspace } from '@/editor/useWorkspace';
import { EditorHeader, CanvasBars, CanvasOptions, CanvasPanels } from '@/features/drawing';
import { FocusSession } from '@/features/focus';
import { StartCanvas } from '@/features/templates';
import { Frames } from '@/features/flipbook';
import { DrawingCanvas } from '@/editor/canvas/DrawingCanvas';
import '@/app/styles/drawing.css';

function starters(w:Workspace) {
  if (w.full || w.focus || w.flipbook || (w.painting && w.props.item.welcome)) return;
  if (w.props.item.welcome || (!w.upright && !w.minimal && w.starting && w.settings.tool==='brush')) return <StartCanvas w={w}/>;
}

export function Drawing(props:DrawingProps) {
  const w = useWorkspace(props);
  // The prompt disappears on contact. Its removal must not change the stroke coordinates.
  const [openedOnExample] = useState(Boolean(props.item.welcome));
  return <Surface theme="system" touch={w.device!=='desktop'} phone={w.device==='phone'}>
    <main className="drawing" data-welcome={props.item.welcome} data-example={openedOnExample}
      data-layout={w.layout} data-upright={w.upright}
      aria-busy={props.status==='Saving…'} data-device={w.device} data-hand={w.prefs.hand} data-full={w.full}>
      <EditorHeader w={w}/>
      {w.focus && <FocusSession plan={w.focus} busy={w.painting} end={()=>w.concentrate(null)}/>}
      <div className="work-area">
        <section className="desk">
          <DrawingCanvas w={w}/>
          <CanvasBars w={w}/>
          {!w.full && <CanvasOptions w={w}/>}
          {starters(w)}
        </section>
        <CanvasPanels w={w}/>
      </div>
      {w.flipbook && !w.focus && !w.full && <Frames w={w}/>}
    </main>
  </Surface>;
}
