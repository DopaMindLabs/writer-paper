import { useRef, type ReactNode } from 'react';
import type { PaperController, PaperDocument } from '@dopamindlabs/writer-paper';
import { Paper } from '@dopamindlabs/writer-paper/react';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Plus } from '@dopamindlabs/writer-ui/icons';
import { Input } from '@dopamindlabs/writer-ui/Input';
import { page, type Page } from '@/core/storage/pages';
import { Notice } from '@/shared/components/controls/Notice';
import { Surface } from '@/shared/components/Surface';
import { Export } from './Export';
import { Library } from './Library';
import { Tools } from './Tools';

interface Props {
  item: Page;
  initial: PaperDocument;
  pages: Page[];
  save: (page: Page) => void;
  remove: (id: string) => Promise<void>;
  saving: boolean;
  failed: boolean;
  drawingError: boolean;
  onError: () => void;
  children?: ReactNode;
}

export function Handwriting({ item, initial, pages, save, remove, saving, failed, drawingError, onError, children }: Props) {
  const api = useRef<PaperController>(null);
  return <main className="studio" aria-busy={saving}>
    <header className="top">
      <div className="brand"><img src="./icon.svg" alt=""/> <span>Writer Paper</span></div>
      <Library pages={pages} select={save} remove={remove}>{children}</Library>
      <IconButton variant="tool" icon={Plus} label="New page" onClick={() => save(page())}/>
      <Input aria-label="Page title" maxLength={80} placeholder="Untitled" value={item.title}
        onChange={e => save({...item, title: e.target.value})}/>
      <span className="grow"/>
      <Export item={item}/>
    </header>
    {failed && <Surface className="flex justify-center p-1">
      <Notice message="Couldn't save your last changes" action={{label:'Try again',run:()=>save(item)}}/>
    </Surface>}
    {drawingError && <p role="alert">Drawing error</p>}
    <section className="sheet">
      <Paper key={item.id} ref={api} label="Drawing surface" initialDocument={initial} fingerDrawing
        onChange={() => { if (api.current) save({...item, paper: api.current.getDocument()}); }}
        onError={onError}>
        <Tools/>
      </Paper>
    </section>
  </main>;
}
