import { useLayoutEffect, useRef, useEffectEvent, type ReactNode } from 'react';

export interface ModalProps {
  label: string;
  onClose: () => void;
  /** Rises from the bottom edge on phones. */
  sheet?: boolean;
  /** Keep the controls and drawing surface outside the panel interactive. */
  dock?: boolean;
  children: ReactNode;
}

/** Native windows trap focus. Docked panels let the same contact close the panel and start a stroke. */
export const Modal = ({ label, onClose, sheet, dock, children }: ModalProps) => {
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
      if (event.target instanceof Element && !event.target.closest('dialog,button,select,input,label')) dismiss();
    };
    if (dock) {
      dialog?.show();
      window.addEventListener('keydown', escape);
      window.addEventListener('pointerdown', outside, true);
    } else dialog?.showModal();
    return () => {
      window.removeEventListener('keydown', escape);
      window.removeEventListener('pointerdown', outside, true);
      dialog?.close();
    };
  }, [dock]);
  return (
    <dialog
      ref={node}
      aria-label={label}
      data-sheet={sheet || undefined}
      data-dock={dock || undefined}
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
