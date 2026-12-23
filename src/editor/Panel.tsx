import { useLayoutEffect, useRef, useEffectEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { ToolButton } from './ToolButton';

interface Props {
  name:string;
  title:string;
  dock?:boolean;
  close:()=>void;
  children:ReactNode;
}

export function Panel({name,title,dock=false,close,children}:Props) {
  const panel = useRef<HTMLDialogElement>(null);
  // Lifting a long press can send a compatibility click into the newly opened menu.
  const pressed = useRef(false);
  const dismiss = useEffectEvent(close);
  useLayoutEffect(() => {
    const node = panel.current;
    const escape = (e:KeyboardEvent) => { if (e.key==='Escape') dismiss(); };
    if (dock) {
      node?.show();
      window.addEventListener('keydown',escape);
    } else node?.showModal();
    return () => {
      window.removeEventListener('keydown',escape);
      node?.close();
    };
  },[dock]);
  return <dialog aria-label={name} ref={panel} data-dock={dock} onCancel={e => {e.preventDefault();close();}}
    onPointerDownCapture={()=>{pressed.current=true;}}
    onClickCapture={e=>{
      if (e.detail && !pressed.current) { e.preventDefault(); e.stopPropagation(); }
      pressed.current=false;
    }}
    onClick={e => {if (e.target===e.currentTarget) close();}}>
    <div className="panel-frame">
      <header><h2>{title}</h2><ToolButton name="Close" icon={X} onClick={close}/></header>
      <section className="panel-body">{children}</section>
    </div>
  </dialog>;
}
