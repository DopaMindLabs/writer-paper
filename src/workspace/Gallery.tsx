import { useState } from 'react';
import { Copy, Trash2, X } from 'lucide-react';
import { fromFile, maxImportMB } from '../app/files';
import { page, type Page } from '../app/pages';
import { landscape } from '../app/example';
import { CanvasTile } from './gallery/CanvasTile';
import { GallerySidebar } from './gallery/GallerySidebar';
import { Action } from './controls/Action';
import { IconButton } from './controls/IconButton';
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
  const options = {'New canvas':'new','New album':'tags','New tag':'tags',Preferences:'preferences'} as const;
  return <section className="gallery">
    <GallerySidebar canvases={pages.length} albums={counts(pages.flatMap(p => p.album ?? []))}
      tags={counts(pages.flatMap(p => p.tags ?? []))} current={filter}
      onOpen={choose} query={query} onQuery={search} onAction={name => w.open(options[name])}/>
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b border-rule p-3">
        <h1 className="title mr-auto text-xl">{filter}</h1>
        <Action onClick={() => sort(!sorted)}>{sorted ? 'Last changed' : 'Sort by name'}</Action>
        <label className="relative cursor-pointer overflow-hidden px-2 focus-within:outline">Import
          <input aria-label="Import JSON" className="absolute inset-0 opacity-0" type="file" accept=".json,application/json"
            onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) fromFile(file).then(open).catch(() => report('Could not open '+file.name+'. Choose a Paper JSON file up to '+maxImportMB+' MB.'));
            }}/>
        </label>
        <IconButton icon={X} label="Close" onClick={w.close}/>
      </header>
      {confirm && <div role="alert" className="flex flex-wrap items-center gap-3 p-3">
        Delete “{confirm.title}”?
        <Action onClick={() => ask(undefined)}>Cancel</Action>
        <Action kind="primary" onClick={() => {
          remove(confirm.id).then(() => ask(undefined)).catch(() => report('Could not delete the canvas. Try again.'));
        }}>Delete</Action>
      </div>}
      {error && <p role="alert" className="p-3">{error}</p>}
      <div className="tiles">
        {show.map(item => <article key={item.id}>
          {item.paper.version === 2
            ? <CanvasTile title={item.title || 'Untitled'} drawing={item.paper} match={query} onOpen={() => open(item)}
              detail={new Date(item.modified).toLocaleDateString('en-GB')+' · '+item.paper.width+' × '+item.paper.height}/>
            : <Action onClick={() => open(item)}>{item.title || 'Untitled'}</Action>}
          <div className="flex">
            <IconButton icon={Copy} label={'Duplicate '+item.title} onClick={() => open({...item,id:crypto.randomUUID(),title:item.title+' copy'})}/>
            <IconButton icon={Trash2} label={'Delete '+item.title} disabled={pages.length===1} onClick={() => ask(item)}/>
          </div>
        </article>)}
        {!show.length && <p>No matching canvases. Try another search.</p>}
      </div>
      <footer className="flex flex-wrap items-center gap-3 border-t border-rule p-3">
        <Action onClick={() => open(page())}>New handwriting page</Action>
        <Action onClick={() => open(page('Alpine study',landscape()))}>See a sample</Action>
        <Action onClick={() => w.open('tags')}>Organise {current.title}</Action>
        {children}
      </footer>
    </div>
  </section>;
}
