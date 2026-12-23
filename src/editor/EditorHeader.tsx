import { Settings } from 'lucide-react';
import { ImportButton } from '../workspace/controls/ImportButton';
import { fromFile } from '../app/files';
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
    <ImportButton label="Import" onImport={file=>fromFile(file).then(select)
      .catch(()=>w.report('Could not open '+file.name+'. Choose a Paper JSON file.'))}/>
    <IconButton label="Preferences" icon={Settings} onClick={()=>w.open('preferences')}/>
  </header>;
  return <TopBar title={item.title} onTitle={title=>select({...item,title})} notice={notice(w)}
    minimal={w.minimal} onBack={()=>w.open('gallery')} show={w.top}
    open={w.panel==='elements'?'layers':w.top.find(id=>id===w.panel)}
    onAction={id=>id==='layers' && w.panel==='elements'?w.close():w.open(id)}/>;
};
