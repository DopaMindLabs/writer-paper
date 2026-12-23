import { useState } from 'react';
import { Copy, Trash2, ArrowUpDown, Upload, PanelLeft, X } from 'lucide-react';
import { fromFile, maxImportMB } from '../app/files';
import { copyTitle, page, type Page } from '../app/pages';
import { landscape } from '../app/example';
import { IconButton } from '../workspace/controls/IconButton';
import { Action } from '../workspace/controls/Action';
import { GallerySidebar } from '../workspace/gallery/GallerySidebar';
import { CanvasTile } from '../workspace/gallery/CanvasTile';
import type { Workspace } from './useWorkspace';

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

const date = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'});

const tile = (item:Page, query:string, open:()=>void) => {
  const title = item.title || 'Untitled';
  if (item.paper.version === 1) return <button className="w-full text-left" onClick={open}>
    <span className="mb-2 grid aspect-4/3 place-items-center border border-rule bg-paper-2">
      <span aria-hidden="true" className="caption">Handwriting</span>
    </span>
    <span className="title block truncate text-base">{title}</span>
  </button>;
  const {width,height} = item.paper;
  return <CanvasTile drawing={item.paper} frame={item.frame} title={title} match={query.trim()}
    detail={date.format(item.modified)+' · '+width+' × '+height} onOpen={open}/>;
};

const importFile = (open:(next:Page)=>void, report:(text:string)=>void) => {
  return <label className="relative flex h-[var(--control)] cursor-pointer items-center gap-2 overflow-hidden border border-rule px-3 focus-within:outline">
    <Upload size={15} aria-hidden="true"/>Import
    <input aria-label="Import JSON" className="absolute inset-0 cursor-pointer opacity-0" type="file" accept=".json,application/json"
      onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) fromFile(file).then(open).catch(() => report('Could not open '+file.name+'. Choose a Paper JSON file up to '+maxImportMB+' MB.'));
      }}/>
  </label>;
};

export const Gallery = ({w}:{readonly w:Workspace}) => {
  const {pages,select,remove,children,item:current} = w.props;
  const [query, search] = useState('');
  const [filter, choose] = useState('All canvases');
  const [confirm, ask] = useState<Page>();
  const [error, report] = useState('');
  const [sorted, sort] = useState(false);
  const [expanded, expand] = useState(false);
  const open = (next:Page) => { w.close(); select(next); };
  const show = pages.filter(item => includes(item,query) && (filter === 'All canvases' ||
    item.album === filter || item.tags?.includes(filter)));
  if (sorted) show.sort((a,b) => a.title.localeCompare(b.title));
  return <section className="gallery" data-expanded={expanded}>
    <GallerySidebar albums={counts(pages.flatMap(p=>p.album??[]))} tags={counts(pages.flatMap(p=>p.tags??[]))}
      canvases={pages.length} query={query} onQuery={search} current={filter}
      onOpen={name=>{ choose(name); expand(false); }}
      onAction={name=>w.open(name==='New canvas'?'new':name==='Preferences'?'preferences':'tags')}/>
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-rule px-6 py-3 max-sm:gap-1 max-sm:px-2">
        <IconButton label="Albums and tags" icon={PanelLeft} className="sm:hidden" pressed={expanded} onClick={()=>expand(!expanded)}/>
        <h1 className="title mr-auto truncate text-2xl max-sm:w-full">{filter}</h1>
        <Action kind="bare" onClick={() => sort(!sorted)}><ArrowUpDown size={14}/>{sorted ? 'Last changed' : 'Sort by name'}</Action>
        {importFile(open,report)}
        <IconButton icon={X} label="Close" onClick={w.close}/>
      </header>
      {confirm && <div role="alert" className="flex flex-wrap items-center gap-3">
        Delete “{confirm.title}”?
        <Action onClick={() => ask(undefined)}>Cancel</Action>
        <Action kind="primary" onClick={() => {
          remove(confirm.id).then(() => ask(undefined)).catch(() => report('Could not delete the canvas. Try again.'));
        }}>Delete</Action>
      </div>}
      {error && <p role="alert">{error}</p>}
      <div className="tiles">
        {show.map(item => <article key={item.id} className="group relative min-w-0">
          {tile(item,query,()=>open(item))}
          <div className="absolute top-1 right-1 flex bg-paper group-hover:opacity-100 group-focus-within:opacity-100 pointer-fine:opacity-0">
            <IconButton icon={Copy} label={'Duplicate '+item.title}
              onClick={() => open({...item, id:crypto.randomUUID(), title:copyTitle(item.title)})}/>
            <IconButton icon={Trash2} label={'Delete '+item.title} disabled={pages.length===1} onClick={() => ask(item)}/>
          </div>
        </article>)}
        {!show.length && <p className="col-span-full">No matching canvases. Try another search.</p>}
      </div>
      <footer className="flex flex-wrap items-center gap-2 border-t border-rule p-2">
        <Action kind="bare" onClick={() => open(page())}>New handwriting page</Action>
        <Action kind="bare" onClick={() => open(page('Alpine study',landscape()))}>See a sample</Action>
        <Action kind="bare" onClick={() => w.open('tags')}>Organise {current.title}</Action>
        {children}
      </footer>
    </div>
  </section>;
};
