import { ArrowLeft, X } from '@dopamindlabs/writer-ui/icons';
import { useId, type ReactNode } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';

export interface WindowProps {
  title: ReactNode;
  onClose: () => void;
  /** Icon buttons beside the close button. */
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  /** Fills the screen: Back at the left, the footer's buttons at the top right. */
  page?: boolean;
  className?: string;
}

/** Title, body and foot shared by every window, side panel and phone sheet. */
export const Window = ({ title, onClose, actions, footer, children, page, className }: WindowProps) => {
  const id = useId();
  if (page) return (
    <section aria-labelledby={id} className="flex h-full flex-col bg-paper">
      <header className="paper-header page-header">
        <IconButton variant="tool" icon={ArrowLeft} label="Back" onClick={onClose} />
        <h2 id={id} className="title flex-1 truncate text-[17px]">{title}</h2>
        {actions}
        {footer}
      </header>
      {children}
    </section>
  );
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
