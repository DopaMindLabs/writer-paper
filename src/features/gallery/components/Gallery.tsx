import { useEffect, useRef, useState } from 'react';
import { Ellipsis } from '@dopamindlabs/writer-ui/icons';
import { fromFile, maxImportMB } from '@/core/storage/files';
import { page, type Page } from '@/core/storage/pages';
import { landscape } from '@/features/templates/data';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { Action } from '@/shared/components/controls/Action';
import { GalleryHeader } from './GalleryHeader';
import { Notice } from '@/shared/components/controls/Notice';
import { Field } from '@/shared/components/controls/Field';
import { useGalleryActions } from '@/features/gallery/hooks/useGalleryActions';
import { GallerySidebar } from './GallerySidebar';
import { CanvasTile } from './CanvasTile';
import type { Workspace } from '@/editor/useWorkspace';

const includes = (item: Page, query:string) => {
  const values = [item.title,item.album,...item.tags ?? []];
  if (item.paper.version === 2) {
    for (const frame of item.paper.frames) for (const layer of frame.layers) {
      values.push(layer.name);
      for (const mark of layer.marks) if (mark.kind === 'text') values.push(mark.body);
    }
  }
  return values.some(value => value?.toLowerCase().includes(query.trim().toLowerCase()));
};

const counts = (values:readonly string[]) => {
  const names = new Map<string,number>();
  for (const value of values) names.set(value,(names.get(value) ?? 0)+1);
  return [...names].map(([name,count]) => ({name,count}));
};

const date = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short'});
const older = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'});
function modified(timestamp:number) {
  const day=new Date(timestamp);
  const today=new Date();
  const yesterday=new Date(today);
  yesterday.setDate(today.getDate()-1);
  if (day.toDateString()===today.toDateString()) return 'Today';
  if (day.toDateString()===yesterday.toDateString()) return 'Yesterday';
  return day.getFullYear()===today.getFullYear()?date.format(day):older.format(day);
}

const tile = (item:Page, query:string, {open,selected,phone}:{open:()=>void;selected?:boolean;phone:boolean}) => {
  const title = item.title || 'Untitled';
  if (item.paper.version === 1) return <button className="w-full text-left aria-pressed:outline-2" aria-pressed={selected} onClick={open}>
    <span className="mb-2 grid aspect-4/3 place-items-center border border-rule bg-paper-2">
      <span aria-hidden="true" className="caption">Handwriting</span>
    </span>
    <span className="title block truncate text-base">{title}</span>
  </button>;
  const {width,height} = item.paper;
  const description=item.paper.frames.length>1?item.paper.frames.length+' frames':width+' × '+height;
  return <CanvasTile drawing={item.paper} frame={item.frame} title={title} selected={selected} match={query.trim()}
    detail={modified(item.modified)+(phone?'':' · '+description)} onOpen={open}/>;
};

function notice({error,report,message,undo}:ReturnType<typeof useGalleryActions>) {
  if (error) return <Notice message={error} action={{label:'Dismiss',run:()=>report('')}}/>;
  if (message) return <Notice message={message} undo action={{label:'Undo',run:undo}}/>;
}

function useSearch() {
  const root=useRef<HTMLElement>(null);
  useEffect(()=>{
    const focus=(event:KeyboardEvent)=>{
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='k') {
        event.preventDefault();
        root.current?.querySelector<HTMLInputElement>('[aria-label="Search"]')?.focus();
      }
    };
    window.addEventListener('keydown',focus);
    return ()=>window.removeEventListener('keydown',focus);
  },[]);
  return root;
}

export const Gallery = ({w}:{readonly w:Workspace}) => {
  const {pages,select,children,busy}=w.props;
  const root=useSearch();
  const actions=useGalleryActions(w.props);
  const {field,value,change,apply,ids,report}=actions;
  const [query, search]=useState('');
  const [filter, choose]=useState('All canvases');
  const [sorted, sort]=useState(false);
  const [expanded, expand]=useState(false);
  const [extras,toggle]=useState(false);
  const open=(next:Page)=>{w.close();select(next);};
  const attached=pages.some(item=>item.id===w.props.item.id && !item.welcome);
  const show=pages.filter(item=>!item.welcome && includes(item,query) && (filter==='All canvases' ||
    item.album===filter || item.tags?.includes(filter)));
  show.sort((a,b)=>sorted?a.title.localeCompare(b.title):b.modified-a.modified);
  const pick=(item:Page)=>{
    if (!ids) return open(item);
    actions.select(ids.includes(item.id)?ids.filter(id=>id!==item.id):[...ids,item.id]);
  };
  return <section ref={root} className="gallery" data-expanded={expanded} inert={busy}>
    <GallerySidebar albums={counts(pages.flatMap(p=>p.album??[]))} tags={counts(pages.flatMap(p=>p.tags??[]))}
      canvases={pages.filter(p=>!p.welcome).length} canOrganise={attached} elements={attached?w.elements.length:undefined} query={query} onQuery={search} current={filter}
      onOpen={name=>{ if (name==='Elements') w.open('elements'); else choose(name); expand(false); }}
      onAction={name=>w.open(name==='New canvas'?'new':name==='Preferences'?'preferences':'tags')}
      extra={<IconButton variant="tool" icon={Ellipsis} label="Gallery options" active={extras} onClick={()=>toggle(!extras)}/>}/>
    <div className="gallery-main flex min-h-0 min-w-0 flex-1 flex-col">
      <GalleryHeader title={filter} count={ids?.length??0} selecting={!!ids} expanded={expanded} sorted={sorted}
        notice={notice(actions)} onExpand={()=>expand(!expanded)} onSort={()=>sort(!sorted)}
        onSelect={()=>ids?actions.stop():actions.select([])} onCommand={actions.command} onClose={w.close}
        onImport={file=>fromFile(file).then(open).catch(()=>report('Could not open '+file.name+'. Choose a Paper JSON file up to '+maxImportMB+' MB.'))}/>
      {field && <div className="flex items-end gap-3 border-y border-rule p-3">
        <Field value={value} maxLength={80} label={field==='Tags'?'Tag':'Album'} onChange={change}/>
        <Action kind="primary" disabled={!value.trim()} onClick={apply}>Apply</Action>
      </div>}
      <div className="tiles">
        {show.map(item=><article key={item.id} className="min-w-0">
          {tile(item,query,{open:()=>pick(item),selected:ids?.includes(item.id),phone:w.device==='phone'})}
        </article>)}
        {!show.length && <p className="col-span-full">{pages.some(item=>!item.welcome)?'No matching canvases. Try another search.':'No canvases yet.'}</p>}
      </div>
    </div>
    {extras && <div className="gallery-options float absolute bottom-16 left-3 z-1 flex flex-col gap-2 p-3">
      <Action kind="bare" onClick={()=>open(page())}>New handwriting page</Action>
      <Action kind="bare" onClick={()=>open(page('Alpine study',landscape()))}>See a sample</Action>
      {children}
    </div>}
  </section>;
};
