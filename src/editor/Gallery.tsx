import { useState } from 'react';
import { Copy, Trash2, Film } from 'lucide-react';
import { fromFile, maxImportMB } from '../app/files';
import { page, type Page } from '../app/pages';
import { landscape } from '../app/example';
import { ToolButton } from './ToolButton';
import { Thumbnail } from './Thumbnail';
import type { Workspace } from './useWorkspace';

function includes(item: Page, query:string) {
  const values = [item.title,item.album,...item.tags ?? []];
  if (item.paper.version === 2) {
    for (const frame of item.paper.frames) for (const layer of frame.layers) {
      values.push(layer.name);
      for (const mark of layer.marks) if (mark.kind === 'text') values.push(mark.body);
    }
  }
  return values.some(value => value?.toLowerCase().includes(query.trim().toLowerCase()));
}

function counts(values:string[]) {
  const names = new Map<string,number>();
  for (const value of values) names.set(value,(names.get(value) ?? 0)+1);
  return [...names].map(([name,count]) => ({name,count}));
}

function navigation(w:Workspace,searchState:{query:string; search:(text:string)=>void},
  filters:{filter:string; choose:(filter:string)=>void}) {
  const {pages}=w.props;
  const {query,search}=searchState;
  const {filter,choose}=filters;
  const categories=[{name:'All canvases',count:pages.length},...counts(pages.flatMap(p=>p.album??[])),
    ...counts(pages.flatMap(p=>p.tags??[]))];
  return <nav>
      <button className="primary" onClick={()=>w.open('new')}>New canvas</button>
      <input type="search" aria-label="Search" placeholder="Search canvases" value={query} onChange={e=>search(e.target.value)}/>
      <button onClick={()=>search('')}>Clear search</button>
      {categories.map(({name,count},i)=><button key={i} aria-pressed={filter===name}
        onClick={()=>choose(name)}>{name} {count}</button>)}
      <button onClick={()=>w.open('tags')}>New tag</button>
      <button onClick={()=>w.open('tags')}>New album</button>
      <button onClick={()=>w.open('preferences')}>Preferences</button>
    </nav>;
}

export function Gallery({w}:{w:Workspace}) {
  const {pages,select,remove,children,item:current} = w.props;
  const [query, search] = useState('');
  const [filter, choose] = useState('All canvases');
  const [confirm, ask] = useState<Page>();
  const [error, report] = useState('');
  const [sorted, sort] = useState(false);
  const open = (next:Page) => { w.close(); select(next); };
  const show = pages.filter(item => includes(item,query) && (filter === 'All canvases' ||
    item.album === filter || item.tags?.includes(filter)));
  if (sorted) show.sort((a,b) => a.title.localeCompare(b.title));
  return <section className="gallery">
    {navigation(w,{query,search},{filter,choose})}
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b border-rule p-3">
        <h1 className="title mr-auto text-xl">{filter}</h1>
        <button onClick={() => sort(!sorted)}>{sorted ? 'Last changed' : 'Sort by name'}</button>
        <label className="relative cursor-pointer overflow-hidden px-2 focus-within:outline">Import
          <input aria-label="Import JSON" className="absolute inset-0 opacity-0" type="file" accept=".json,application/json"
            onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) fromFile(file).then(open).catch(() => report('Could not open '+file.name+'. Choose a Paper JSON file up to '+maxImportMB+' MB.'));
            }}/>
        </label>

      </header>
      {confirm && <div role="alert" className="flex flex-wrap items-center gap-3 p-3">
        Delete “{confirm.title}”?
        <button onClick={() => ask(undefined)}>Cancel</button>
        <button className="primary" onClick={() => {
          remove(confirm.id).then(() => ask(undefined)).catch(() => report('Could not delete the canvas. Try again.'));
        }}>Delete</button>
      </div>}
      {error && <p role="alert" className="p-3">{error}</p>}
      <div className="tiles">
        {show.map(item => <article key={item.id}>
          {item.paper.version === 2
            ? <button className="tile" onClick={()=>open(item)}>
                <Thumbnail doc={item.paper} frame={item.frame}/>
                {item.title || 'Untitled'} <small>{item.paper.width} × {item.paper.height}</small>
                {item.paper.frames.length>1 && <Film aria-label="Flipbook" role="img"/>}
              </button>
            : <button onClick={() => open(item)}>{item.title || 'Untitled'}</button>}
          <div className="flex">
            <ToolButton icon={Copy} name={'Duplicate '+item.title} onClick={() => open({...item,id:crypto.randomUUID(),title:item.title+' copy'})}/>
            <ToolButton icon={Trash2} name={'Delete '+item.title} disabled={pages.length===1} onClick={() => ask(item)}/>
          </div>
        </article>)}
        {!show.length && <p>No matching canvases. Try another search.</p>}
      </div>
      <footer className="flex flex-wrap items-center gap-3 border-t border-rule p-3">
        <button onClick={() => open(page())}>New handwriting page</button>
        <button onClick={() => open(page('Alpine study',landscape()))}>See a sample</button>
        <button onClick={() => w.open('tags')}>Organise {current.title}</button>
        {children}
      </footer>
    </div>
  </section>;
}
