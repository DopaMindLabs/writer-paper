import {
  Copy, Pencil, Tag, FilePlus2, ImagePlus, FlipVertical2, Hand, MessageSquareText, SlidersHorizontal, Share,
  Expand, Film, Images, Settings, Focus,
} from 'lucide-react';
import { MoreMenu } from '../workspace/panels/MoreMenu';
import { copyTitle, page } from '../app/pages';
import { fit, type Workspace } from './useWorkspace';

export const WorkspaceMenu = ({w}:{readonly w:Workspace}) => {
  const {item,select,status} = w.props;
  const actions = [
    [
      {icon:Pencil, label:'Rename', run:() => requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[aria-label="Canvas title"]')?.select())},
      {icon:Copy, label:'Duplicate', run:() => select(page(copyTitle(item.title),w.doc))},
      {icon:Tag, label:'Tags', run:() => w.open('tags')},
      {icon:FilePlus2, label:'New canvas', run:() => w.open('new')},
    ], [
      {icon:ImagePlus, label:'Add picture', run:() => w.open('picture')},
      {icon:FlipVertical2, label:'Flip view', run:() => w.move({...w.view,flipped:!w.view.flipped})},
      {icon:Hand, label:'Move canvas', run:() => w.tool('hand')},
      {icon:MessageSquareText, label:'Annotate', run:() => w.tool('annotate')},
      {icon:SlidersHorizontal, label:'Adjust', run:() => w.open('adjust')},
      {icon:Share, label:'Export', run:() => w.open('export')},
      {icon:Expand, label:'Full screen', run:() => w.expand(true)},
      {icon:Film, label:'Flipbook', run:() => { if (w.playing !== null) w.seek(w.frame); w.strip(!w.flipbook); w.move(fit); w.start(false); }},
    ], [
      {icon:Images, label:'Gallery', run:() => w.open('gallery')},
      {icon:Settings, label:'Preferences', run:() => w.open('preferences')},
      {icon:Focus, label:'Focus', run:() => w.open('focus')},
    ],
  ];
  const hide = new Set<string>();
  if (w.device!=='phone') for (const name of ['Export','Full screen','Adjust']) hide.add(name);
  if (status!=='Saved') for (const name of ['New canvas','Duplicate','Gallery']) hide.add(name);
  return <MoreMenu groups={actions} hide={[...hide]} onClose={w.close} onSelect={name=>{
    w.close();
    actions.flat().find(action=>action.label===name)?.run();
  }}/>;
};
