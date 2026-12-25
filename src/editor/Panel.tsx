import type { ReactNode } from 'react';
import { Modal } from '../workspace/controls/Modal';
import { Window } from '../workspace/controls/Window';

interface Props {
  name:string;
  title?:string;
  dock?:boolean;
  pinned?:boolean;
  sheet?:boolean;
  close:()=>void;
  children:ReactNode;
}

export function Panel({name,title,dock,pinned,sheet,close,children}:Props) {
  return <Modal label={name} onClose={close} dock={dock} pinned={pinned} sheet={sheet}>
    {title ? <Window title={title} onClose={close}>
      <section className="panel-body">{children}</section>
    </Window> : children}
  </Modal>;
}
