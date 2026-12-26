import type { ReactNode } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';

export interface SettingRowProps {
  label: string;
  /** Dims the whole row while its control has nothing to change. */
  disabled?: boolean;
  children: ReactNode;
}

/** The name at the left and its control at the right. */
export const SettingRow = ({ label, disabled, children }: SettingRowProps) => (
  <div className="setting-row" {...(disabled && { role: 'group', 'aria-disabled': true })}>
    <span className={cn('flex-1', disabled && 'opacity-40')}>{label}</span>
    {children}
  </div>
);
