import { Brush, Import, Settings } from 'lucide-react';
import { IconButton } from '../workspace/controls/IconButton';
import { TopBar, topActions } from '../workspace/bars/TopBar';
import { ZoomBar } from '../workspace/bars/ZoomBar';
import { presets, title, chooseBrush } from './brushes';
import { fit, type Workspace } from './useWorkspace';

function shortcuts(w:Workspace) {
  const list=[...presets,...w.doc.brushes];
  return <>
    <select aria-label="Brush preset" className="brush-preset" value={w.settings.ink.name}
      onChange={e=>chooseBrush(w,list[e.currentTarget.selectedIndex])}>
      {list.map((b,i)=><option key={i} value={b.name}>{title(b.name)}</option>)}
    </select>
    <ZoomBar className="tablet-zoom" zoom={w.view.zoom} onZoom={w.zoom} onFit={()=>w.move(fit)}/>
  </>;
}

export function EditorHeader({w}:{w:Workspace}) {
  const {item,select,status}=w.props;
  if (item.welcome) return <header className="opening-header">
    <span className="title mr-auto">Paper</span>
    <IconButton label="Brush" icon={Brush} pressed={w.panel==='brushes'} onClick={()=>w.open('brushes')}/>
    <IconButton label="Gallery" icon={Import} onClick={()=>w.open('gallery')}/>
    <IconButton label="Preferences" icon={Settings} onClick={()=>w.open('preferences')}/>
  </header>;
  const show=topActions[w.device];
  return <TopBar title={item.title} onTitle={title=>select({...item,title})} status={status}
    onBack={()=>w.open('gallery')} show={show} open={show.find(id=>id===w.panel)} onAction={w.open}>
    {w.device==='tablet' && shortcuts(w)}
  </TopBar>;
}
