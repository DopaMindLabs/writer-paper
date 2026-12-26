import type { ReactNode } from 'react';
import { Modal } from './Modal';
import { Window } from './Window';

interface Props {
  name:string;
  title?:string;
  dock?:boolean;
  pinned?:boolean;
  sheet?:boolean;
  page?:boolean;
  close:()=>void;
  children:ReactNode;
}

export function Panel({name,title,dock,pinned,sheet,page,close,children}:Props) {
  return <Modal label={name} onClose={close} dock={dock} pinned={pinned} sheet={sheet} page={page}>
    {title ? <Window title={title} onClose={close}>
      <section className="panel-body">{children}</section>
    </Window> : children}
  </Modal>;
}
