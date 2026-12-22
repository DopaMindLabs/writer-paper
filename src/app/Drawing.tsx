import { useWorkspace, type DrawingProps } from '../workspace/useWorkspace';
import { TopBar, topActions } from '../workspace/bars/TopBar';
import { Surface } from '../workspace/Surface';
import { CanvasBars } from '../workspace/CanvasBars';
import { CanvasPanels } from '../workspace/CanvasPanels';
import { FocusSession } from '../workspace/FocusSession';
import { StartCanvas } from '../workspace/StartCanvas';
import { FlipbookStrip } from '../workspace/panels/FlipbookStrip';
import { DrawingCanvas } from './DrawingCanvas';
import './drawing.css';

const theme = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

function showStarters(w:ReturnType<typeof useWorkspace>) {
  return w.starting && !w.flipbook && w.settings.tool === 'brush' && !w.focus && !w.full;
}

export function Drawing(props:DrawingProps) {
  const w = useWorkspace(props);
  const {item,status,select} = props;
  const welcome = item.welcome;
  const showBar = !welcome && !w.full && !w.focus;
  return <Surface className="workspace" touch={w.device!=='desktop'}
    theme={theme()}>
    <main className="drawing" data-device={w.device} data-hand={w.prefs.hand} data-welcome={welcome}>
      {showBar && <TopBar title={item.title} onTitle={title => select({...item,title})}
        status={status} show={topActions[w.device]} onAction={w.open}
        onBack={() => w.open('gallery')}/>}
      {w.focus && <FocusSession plan={w.focus} busy={w.painting} end={() => w.concentrate(null)}/>}
      {status === 'Save failed' && <div role="alert" className="flex justify-center gap-3 p-2">
        Could not save on this device.
        <button onClick={() => select(item)}>Try again</button>
        <button onClick={() => w.open('export')}>Export backup</button>
      </div>}
      {w.warning && <p role="alert" className="text-center">{w.warning}</p>}
      <section className="desk">
        <DrawingCanvas w={w}/>
        {!welcome && <CanvasBars w={w}/>}
        {(welcome || showStarters(w)) && <StartCanvas w={w}/>}
      </section>
      {w.flipbook && !w.focus && <FlipbookStrip drawing={w.doc} frame={w.frame} onFrame={w.seek}
        onPreview={w.preview} onEdit={w.edit} onion={w.onion} onOnion={w.fade}/>}
      <CanvasPanels w={w}/>
    </main>
  </Surface>;
}
