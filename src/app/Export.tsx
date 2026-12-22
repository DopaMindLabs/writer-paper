import { useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { download } from './files';
import type { Page } from './pages';

export function Export({item}: {item: Page}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);
  return <>
    <button aria-label="Export" className="solid" onClick={() => dialog.current?.showModal()}>
      <Download/><span>Export</span>
    </button>
    <dialog ref={dialog} aria-label="Export page" onClose={() => setFailed(false)}>
      <header><h2>Export page</h2><button aria-label="Close" onClick={() => dialog.current?.close()}><X/></button></header>
      {(['png', 'svg', 'json'] as const).map(format =>
        <button key={format} className="format" onClick={() => {
          download(item, format).then(() => dialog.current?.close()).catch(() => setFailed(true));
        }}>
          <strong>{format.toUpperCase()}</strong>
          {{png: 'Image', svg: item.paper.version === 2 ? 'Embedded image' : 'Scalable vector', json: 'Editable Paper document'}[format]}
        </button>)}
      {failed && <p role="alert">Could not export this page. Try again.</p>}
    </dialog>
  </>;
}
