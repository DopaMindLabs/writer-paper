import { useRef, useState, type ReactNode } from 'react';
import type { Page } from '@/core/storage/pages';
import { Handwriting } from '@/features/handwriting';
import { usePages, type PageSource } from '@/app/hooks/usePages';
import { Drawing } from '@/app/screens/Drawing';

type Props = PageSource & { children?: ReactNode };

export function App(props: Props) {
  const {store,children}=props;
  const {pages,replace,item,batch,busy,leave,shuffle}=usePages(props);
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
  return <Handwriting item={item} initial={item.paper} pages={pages} save={save} remove={remove}
    saving={status === 'Saving…'} failed={failed} drawingError={status === 'Drawing error'}
    onError={() => setStatus('Drawing error')}>{children}</Handwriting>;
}
