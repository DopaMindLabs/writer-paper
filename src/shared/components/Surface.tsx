import type { ReactNode } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { useTooltips } from '@/shared/hooks/useTooltips';
import './Surface.scss';

export interface SurfaceProps {
  children?: ReactNode;
  className?: string;
  theme?: 'light' | 'dark' | 'system';
  /** 44 px targets for tablets and phones. */
  touch?: boolean;
  /** Larger text in menus and lists. */
  phone?: boolean;
}

export function Surface({ children, className, theme = 'light', touch = false, phone = false }: SurfaceProps) {
  const root = useTooltips();
  return (
    <div ref={root} className={cn('paper-ui', className)} data-theme={theme}
      data-touch={touch || phone || undefined} data-phone={phone || undefined}>
      {children}
    </div>
  );
}
