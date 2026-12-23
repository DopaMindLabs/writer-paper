import { Brush, Import, Settings } from 'lucide-react';
import { IconButton } from '../workspace/controls/IconButton';
import { Notice } from '../workspace/controls/Notice';
import { TopBar } from '../workspace/bars/TopBar';
import type { Workspace } from './useWorkspace';

const notice = (w:Workspace) => {
  const {item,select,status}=w.props;
  if (w.props.failed || status==='Save failed') return <Notice message="Couldn't save your last changes"
    action={{label:'Try again',run:()=>select(item)}}/>;
  if (w.warning) return <Notice message={w.warning} action={{label:'Dismiss',run:()=>w.report('')}}/>;
};

export const EditorHeader = ({w}:{readonly w:Workspace}) => {
  const {item,select}=w.props;
  if (w.full || w.focus) return notice(w);
  if (item.welcome) return <header className="opening-header">
    <span className="title mr-auto">Paper</span>
    {notice(w)}
    <IconButton label="Brush" icon={Brush} pressed={w.panel==='brushes'} onClick={()=>w.open('brushes')}/>
    <IconButton label="Gallery" icon={Import} onClick={()=>w.open('gallery')}/>
    <IconButton label="Preferences" icon={Settings} onClick={()=>w.open('preferences')}/>
  </header>;
  return <TopBar title={item.title} onTitle={title=>select({...item,title})} notice={notice(w)}
    minimal={w.minimal} onBack={()=>w.open('gallery')} show={w.top}
    open={w.top.find(id=>id===w.panel)} onAction={w.open}/>;
};
