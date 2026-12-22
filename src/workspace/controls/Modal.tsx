import { useEffect, useRef, type ReactNode } from 'react';

export interface ModalProps {
  label: string;
  onClose: () => void;
  /** Rises from the bottom edge on phones. */
  sheet?: boolean;
  children: ReactNode;
}

/** The native dialog traps focus, closes with Escape and returns focus afterwards. */
export const Modal = ({ label, onClose, sheet, children }: ModalProps) => {
  const node = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = node.current;
    dialog?.showModal();
    return () => { dialog?.close(); };
  }, []);
  return (
    <dialog
      ref={node}
      aria-label={label}
      data-sheet={sheet || undefined}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      {children}
    </dialog>
  );
};
