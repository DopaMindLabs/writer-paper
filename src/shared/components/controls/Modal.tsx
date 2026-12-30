import { useLayoutEffect, useRef, useEffectEvent, type CSSProperties, type ReactNode } from 'react';

export interface ModalProps {
  label: string;
  style?: CSSProperties;
  onClose: () => void;
  /** Rises from the bottom edge on phones. */
  sheet?: boolean;
  /** Keep the controls and drawing surface outside the panel interactive. */
  dock?: boolean;
  /** Keep a side panel open while drawing on the resized page. */
  pinned?: boolean;
  /** Fills the screen instead of floating over the drawing. */
  page?: boolean;
  children: ReactNode;
}

/** Native windows trap focus. Docked panels let the same contact close the panel and start a stroke. */
export const Modal = ({ label, onClose, sheet, dock, pinned, page, style, children }: ModalProps) => {
  const backdrop = useRef(false);
  const pressed = useRef(false);
  const node = useRef<HTMLDialogElement>(null);
  const dismiss = useEffectEvent(onClose);
  useLayoutEffect(() => {
    const dialog = node.current;
    const trigger = document.activeElement;
    const escape = (event:KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      dismiss();
      if (trigger instanceof HTMLElement) trigger.focus({preventScroll:true});
    };
    const outside = (event:PointerEvent) => {
      const target=event.target;
      if (!(target instanceof Element) || target.closest('dialog,button,select,input,label')) return;
      if (pinned && target.closest('.drawing-page')) {
        if (label!=='more') return;
        event.stopPropagation();
      }
      dismiss();
    };
    if (dock) {
      dialog?.show();
      window.addEventListener('keydown', escape);
      window.addEventListener('pointerdown', outside, true);
    } else dialog?.showModal();
    dialog?.focus({preventScroll:true});
    return () => {
      window.removeEventListener('keydown', escape);
      window.removeEventListener('pointerdown', outside, true);
      dialog?.close();
    };
  }, [dock,pinned,label]);
  return (
    <dialog
      ref={node}
      style={style}
      aria-label={label}
      data-sheet={sheet || undefined}
      data-dock={dock || undefined}
      data-page={page || undefined}
      data-pinned={pinned || undefined}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onPointerDownCapture={(event) => {
        pressed.current = true;
        backdrop.current = event.target === event.currentTarget;
      }}
      onClickCapture={(event) => {
        // Ignore the synthetic click made by lifting a long press over a new menu.
        if (event.detail && !pressed.current) { event.preventDefault(); event.stopPropagation(); }
        pressed.current = false;
      }}
      onClick={(event) => { if (backdrop.current && event.target === event.currentTarget) onClose(); }}
    >
      {children}
    </dialog>
  );
};
