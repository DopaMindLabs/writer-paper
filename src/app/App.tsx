import { useRef, useState, type ReactNode } from 'react';
import { Check, Plus } from 'lucide-react';
import { Paper } from '@dopamindlabs/writer-paper/react';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { Input } from '../components/ui/input';
import { Library } from './Library';
import { Drawing } from './Drawing';
import { Tools } from './Tools';
import { Export } from './Export';
import { page, type Page, type library } from './pages';

type Props = { children?: ReactNode; initial: Page[]; store: ReturnType<typeof library> };

export function App({children, initial, store}: Props) {
  const [pages, replace] = useState(initial);
  const item = pages[0];
  const api = useRef<PaperController>(null);
  const [status, setStatus] = useState<'Saving…' | 'Saved' | 'Save failed' | 'Drawing error'>('Saved');
  const revision = useRef(0);
  const save = (next: Page) => {
    const token = ++revision.current;
    const updated = {...next, welcome:undefined, modified: Date.now()};
    replace(current => [updated, ...current.filter(p => !p.welcome && p.id !== updated.id)]);
    setStatus('Saving…');
    store.save(updated).then(() => {
      if (token === revision.current) setStatus('Saved');
    }).catch(() => {
      if (token === revision.current) setStatus('Save failed');
    });
  };
  const remove = async (id: string) => {
    await store.remove(id);
    replace(current => current.filter(p => p.id !== id));
    if (id === item.id) save(pages[1]);
  };
  if (item.paper.version === 2) return <Drawing key={item.id} initial={item.paper} frame={item.frame}
    item={item} pages={pages} select={save} remove={remove} status={status === 'Drawing error' ? undefined : status}
    save={(paper, frame) => save({...item, paper, frame})}>{children}</Drawing>;
  return <main className="studio">
    <header className="top">
      <div className="brand"><img src="./mark.svg" alt=""/> <span>Writer Paper</span></div>
      <Library pages={pages} select={save} remove={remove}>{children}</Library>
      <button title="New page" aria-label="New page" onClick={() => save(page())}><Plus/></button>
      <Input aria-label="Page title" maxLength={80} placeholder="Untitled" value={item.title}
        onChange={e => save({...item, title: e.target.value})}/>
      <div className="status" role="status">
        {status === 'Saved' && <Check/>}<span>{status}</span>
      </div>
      <Export item={item}/>
    </header>
    {status === 'Save failed' && <button className="retry" onClick={() => save(item)}>
      Save failed. Retry or export a backup.
    </button>}
    <section className="sheet">
      <Paper key={item.id} ref={api} label="Drawing surface" initialDocument={item.paper} fingerDrawing
        onChange={() => { if (api.current) save({...item, paper: api.current.getDocument()}); }}
        onError={() => setStatus('Drawing error')}>
        <Tools/>
      </Paper>
    </section>
  </main>;
}
