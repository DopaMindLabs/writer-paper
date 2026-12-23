import { useState } from 'react';
import { page } from '../app/pages';
import { fit, type Workspace } from './useWorkspace';

export function WorkspaceMenu({w}:{w:Workspace}) {
  const {item,select,status} = w.props;
  const [query,search]=useState('');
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
  const hide = new Set<string>();
  if (w.device!=='phone') for (const name of ['Export','Full screen','Adjust']) hide.add(name);
  if (status!=='Saved') for (const name of ['New canvas','Duplicate','Gallery']) hide.add(name);
  const items=Object.keys(actions).filter(name=>!hide.has(name) && name.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <input type="search" aria-label="Find a tool" placeholder="Find a tool" value={query} onChange={e=>search(e.target.value)}/>
    <div role="menu" aria-label="More" className="action-menu" onKeyDown={e=>{
      const list=[...e.currentTarget.querySelectorAll('button')];
      const index=list.indexOf(e.target as HTMLButtonElement);
      const positions:Record<string,number>={ArrowDown:index+1,ArrowUp:index-1,Home:0,End:list.length-1};
      if (!(e.key in positions)) return;
      e.preventDefault();
      list[(positions[e.key]+list.length)%list.length]?.focus();
    }}>
      {items.map(name=><button key={name} role="menuitem" onClick={()=>{w.close(); actions[name]();}}>{name}</button>)}
      {!items.length && <p>Nothing called “{query}”.</p>}
    </div>
  </>;
}
