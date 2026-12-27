import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { useRef, useState, type ReactNode } from 'react';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { Layers, FilePlusCorner, Upload, Trash, X, Files, FilePenLine } from '@dopamindlabs/writer-ui/icons';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { fromFile, maxImportMB } from '@/core/storage/files';
import { page, type Page } from '@/core/storage/pages';

type Props = { children?: ReactNode; pages: Page[]; select: (p: Page) => void; remove: (id: string) => Promise<void> };

export function Library({children, pages, select, remove}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, report] = useState('');
  const [confirm, request] = useState('');
  const open = (item: Page) => {
    select(item);
    dialog.current?.close();
  };
  return <>
    <button aria-label="Pages" title="Pages" className="pages" onClick={() => dialog.current?.showModal()}>
      <Files/> <span>Pages</span>
    </button>
    <dialog ref={dialog} aria-label="Your pages" onClose={() => { report(''); request(''); }}>
      <header><h2>Your pages</h2><IconButton variant="tool" icon={X} label="Close" onClick={() => dialog.current?.close()}/></header>
      <div className="actions">
        <Button kind="bare" className="solid" onClick={() => open(page())}><FilePlusCorner/> New page</Button>
        <Button kind="bare" onClick={() => open(page('Drawing', newCanvas({width:1200, height:900})))}>
          <Layers/> New drawing
        </Button>
        <label className="import"><Upload/> Import JSON
          <input type="file" aria-label="Import JSON" accept=".json,application/json" onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) fromFile(file).then(open).catch(() => report('Choose a valid Paper v1 or v2 JSON file up to '+maxImportMB+' MB.'));
          }}/>
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      {pages.map(item => <div className="row" key={item.id}>
        <button onClick={() => open(item)}>{item.paper.version === 2 ? <Layers/> : <FilePenLine/>}<span>{item.title || 'Untitled'}</span></button>
        {confirm === item.id ? <>
          <button onClick={() => request('')}>Cancel</button>
          <button className="danger" onClick={() => {
            remove(item.id).then(() => request('')).catch(() => report('Could not delete this page.'));
          }}>Delete</button>
        </> : <IconButton variant="tool" icon={Trash} label={'Delete ' + item.title} disabled={pages.length === 1}
          onClick={() => request(item.id)}/>}
      </div>)}
      <small>Saved on this device. Export JSON to keep an editable backup.</small>
      {children}
    </dialog>
  </>;
}
