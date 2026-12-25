import { X } from '@dopamindlabs/writer-ui/icons';
import { useId, type ReactNode } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/icon';

export interface WindowProps {
  title: ReactNode;
  onClose: () => void;
  /** Icon buttons beside the close button. */
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Title, body and foot shared by every window, side panel and phone sheet. */
export const Window = ({ title, onClose, actions, footer, children, className }: WindowProps) => {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn('flex max-h-[inherit] flex-col bg-paper', className)}>
      <header className="flex flex-none items-center border-b border-rule py-2 pr-2 pl-4">
        <h2 id={id} className="title flex-1 text-[17px]">{title}</h2>
        {actions}
        <IconButton variant="tool" icon={X} label="Close" onClick={onClose} />
      </header>
      {children}
      {footer && (
        <footer className="flex flex-none flex-wrap items-center justify-end gap-2.5 border-t border-rule px-5 py-3.5">{footer}</footer>
      )}
    </section>
  );
};
