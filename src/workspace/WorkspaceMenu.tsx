import { Film, Expand, SlidersHorizontal, Hand, MessageSquareText, SquarePlus, Grid2x2 } from 'lucide-react';
import { page } from '../app/pages';
import { MoreMenu } from './panels/MoreMenu';
import { fit, type Workspace } from './useWorkspace';

const extra = [
  {icon:SquarePlus,label:'New canvas'}, {icon:Film,label:'Flipbook'}, {icon:Hand,label:'Move canvas'},
  {icon:MessageSquareText,label:'Annotate'}, {icon:SlidersHorizontal,label:'Adjust'},
  {icon:Expand,label:'Full screen'}, {icon:Grid2x2,label:'Gallery'},
];
export function WorkspaceMenu({w}:{w:Workspace}) {
  const {item,select,status} = w.props;
  const actions:Record<string,()=>void> = {
    Rename:() => requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[aria-label="Canvas title"]')?.select()),
    Duplicate:() => select(page(item.title+' copy',w.doc)),
    Tags:() => w.open('tags'),
    'New canvas':() => w.open('new'),
    'Add picture':() => w.open('picture'),
    'Flip view':() => w.move({...w.view,flipped:!w.view.flipped}),
    'Move canvas':() => w.tool('hand'),
    Annotate:() => w.tool('annotate'),
    Adjust:() => w.open('adjust'),
    Export:() => w.open('export'),
    'Full screen':() => w.expand(true),
    Flipbook:() => { if (w.playing !== null) w.seek(w.frame); w.strip(!w.flipbook); w.move(fit); w.start(false); },
    Gallery:() => w.open('gallery'),
    Preferences:() => w.open('preferences'),
    Focus:() => w.open('focus'),
  };
  const hide = ['Canvas size','Elements','Time-lapse','Layouts','Arrange buttons'];
  if (w.device === 'desktop') hide.push('Export','Full screen');
  if (w.device !== 'phone') hide.push('Adjust');
  if (status !== 'Saved') hide.push('New canvas','Duplicate','Gallery');
  return <MoreMenu extra={extra} hide={hide} className="w-60 max-w-full" onSelect={name => {
    w.close();
    actions[name]();
  }}/>;
}
