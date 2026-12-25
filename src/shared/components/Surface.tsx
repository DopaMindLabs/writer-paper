import type { ReactNode } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';
import '@/app/styles/surface.css';

export interface SurfaceProps {
  children?: ReactNode;
  className?: string;
  theme?: 'light' | 'dark' | 'system';
  /** 44 px targets for tablets and phones. */
  touch?: boolean;
}

export const Surface = ({ children, className, theme = 'light', touch = false }: SurfaceProps) => (
  <div className={cn('paper-ui', className)} data-theme={theme} data-touch={touch || undefined}>
    {children}
  </div>
);
