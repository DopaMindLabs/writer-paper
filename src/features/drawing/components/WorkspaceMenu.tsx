import { FilePlusCorner, Film, LayoutGrid, Redo2, Scan } from '@dopamindlabs/writer-ui/icons';
import { actions, topActions } from '@/editor/topActions';
import { MoreMenu, moreGroups } from './MoreMenu';
import { allTools, standardTools } from '@/editor/tools';
import { copyTitle, page } from '@/core/storage/pages';
import { fit } from '@/editor/view';
import type { Workspace } from '@/editor/useWorkspace';

function shortcuts(w:Workspace) {
  const tools = standardTools.filter(id => w.minimal ? id!=='brush' && id!=='eraser' :
    w.device!=='phone' && !w.barTools.includes(id));
  return [
    ...tools.map(id => ({...allTools[id],run:()=>w.tool(id)})),
    ...w.minimal ? [{icon:Redo2,label:'Redo',disabled:!w.editor.canRedo,run:()=>w.editor.redo()}] : [],
    ...topActions.desktop.filter(id=>!w.top.includes(id)).map(id=>({...actions[id],run:()=>w.open(id)})),
  ];
}

function commands(w:Workspace) {
  const {item,select} = w.props;
  const run:Record<typeof moreGroups[number][number]['label'],()=>void> = {
    Rename:()=>w.open('rename'),
    Duplicate:()=>select(page(copyTitle(item.title),w.doc)),
    Tags:()=>w.open('tags'),
    'Canvas size':()=>w.open('dimensions'),
    'Add picture':()=>w.open('picture'),
    Elements:()=>w.open('elements'),
    'Flip view':()=>w.move({...w.view,flipped:!w.view.flipped}),
    'Time-lapse':()=>w.open('recording'),
    Focus:()=>w.open('focus'),
    Layouts:()=>w.open('layouts'),
    'Arrange buttons':()=>w.open('arrange'),
    Settings:()=>w.open('settings'),
  };
  return moreGroups.flat().map(entry=>({...entry,run:run[entry.label]}));
}

export const WorkspaceMenu = ({w}:{readonly w:Workspace}) => {
  const icons=shortcuts(w);
  const extra=[
    {icon:Film,label:'Flipbook',run:()=>{
      if (w.playing !== null) w.seek(w.frame);
      w.strip(!w.flipbook);
      w.move(fit);
      w.start(false);
    }},
    {icon:FilePlusCorner,label:'New canvas',run:()=>w.open('new')},
    {icon:LayoutGrid,label:'Gallery',run:()=>w.open('gallery')},
    {...allTools.hand,run:()=>w.tool('hand')},
    {...allTools.annotate,run:()=>w.tool('annotate')},
    {icon:Scan,label:'Fit canvas',run:()=>w.move(fit)},
  ];
  const hide=w.props.status==='Saved' ? [] : ['New canvas','Duplicate','Gallery'];
  return <MoreMenu className="workspace-menu" shortcuts={icons} extra={extra} hide={hide} onSelect={name=>{
    w.close();
    [...icons,...commands(w),...extra].find(action=>action.label===name)?.run();
  }}/>;
};
