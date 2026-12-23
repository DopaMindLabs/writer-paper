import { useRef, useState, type ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { Paper } from '@dopamindlabs/writer-paper/react';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { Input } from '../components/ui/input';
import { Library } from './Library';
import { Drawing } from './Drawing';
import { Tools } from './Tools';
import { Export } from './Export';
import { Notice } from '../workspace/controls/Notice';
import { Surface } from '../workspace/Surface';
import { page, welcomePage, type Batch, type Page, type library } from './pages';

type Props = { children?: ReactNode; initial: Page[]; store: ReturnType<typeof library> };

// Keep the open canvas mounted behind the gallery until the user leaves or undoes a deletion.
function usePages({initial,store}:Props) {
  const [pages,replace]=useState(initial);
  const [detached,hold]=useState<Page>();
  const [busy,wait]=useState(false);
  const item=detached ?? pages[0];
  const shuffle=()=>{
    const next=welcomePage((item.welcomeVariation ?? 0)+1);
    replace(current=>[next,...current.filter(item=>!item.welcome)]);
  };
  const batch:Batch=async (operation,items)=>{
    wait(true);
    try {
      await store.batch(operation,items);
      const changed=new Map(items.map(p=>[p.id,p]));
      const rest=pages.filter(p=>!changed.has(p.id) && !p.welcome);
      const next=operation==='remove'?rest:[...items,...rest];
      const current=next.find(p=>p.id===item.id);
      hold(current?undefined:item);
      replace(current?[current,...next.filter(p=>p!==current)]:next);
    } finally { wait(false); }
  };
  const leave=()=>{
    if (!pages.length) replace([welcomePage()]);
    hold(undefined);
  };
  return {pages,replace,item,batch,busy,leave,shuffle};
}

export function App(props: Props) {
  const {store,children}=props;
  const {pages,replace,item,batch,busy,leave,shuffle}=usePages(props);
  const api = useRef<PaperController>(null);
  const [status, setStatus] = useState<'Saving…' | 'Saved' | 'Save failed' | 'Drawing error'>('Saved');
  const revision = useRef(0);
  const [failed,showFailure]=useState(false);
  const save = (next: Page) => {
    leave();
    const token = ++revision.current;
    const updated = {...next, welcome:undefined, welcomeVariation:undefined, modified: Date.now()};
    replace(current => [updated, ...current.filter(p => !p.welcome && p.id !== updated.id)]);
    setStatus('Saving…');
    store.save(updated).then(() => {
      if (token === revision.current) { setStatus('Saved'); showFailure(false); }
    }).catch(() => {
      if (token === revision.current) { setStatus('Save failed'); showFailure(true); }
    });
  };
  const remove = async (id: string) => {
    await store.remove(id);
    replace(current => current.filter(p => p.id !== id));
    if (id === item.id) save(pages[1]);
  };
  if (item.paper.version === 2) return <Drawing key={item.id} initial={item.paper} frame={item.frame}
    item={item} pages={pages} shuffle={shuffle} select={save} batch={batch} busy={busy} leave={leave} failed={failed} status={status === 'Drawing error' ? undefined : status}
    save={(paper, frame) => save({...item, paper, frame})}>{children}</Drawing>;
  return <main className="studio" aria-busy={status==='Saving…'}>
    <header className="top">
      <div className="brand"><img src="./mark.svg" alt=""/> <span>Writer Paper</span></div>
      <Library pages={pages} select={save} remove={remove}>{children}</Library>
      <button title="New page" aria-label="New page" onClick={() => save(page())}><Plus/></button>
      <Input aria-label="Page title" maxLength={80} placeholder="Untitled" value={item.title}
        onChange={e => save({...item, title: e.target.value})}/>
      <span className="grow"/>
      <Export item={item}/>
    </header>
    {failed && <Surface className="flex justify-center p-1">
      <Notice message="Couldn't save your last changes" action={{label:'Try again',run:()=>save(item)}}/>
    </Surface>}
    {status === 'Drawing error' && <p role="alert">Drawing error</p>}
    <section className="sheet">
      <Paper key={item.id} ref={api} label="Drawing surface" initialDocument={item.paper} fingerDrawing
        onChange={() => { if (api.current) save({...item, paper: api.current.getDocument()}); }}
        onError={() => setStatus('Drawing error')}>
        <Tools/>
      </Paper>
    </section>
  </main>;
}
