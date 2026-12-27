import type { ReactNode } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';

export interface SettingRowProps {
  label: string;
  disabled?: boolean;
  children: ReactNode;
}

export const SettingRow = ({ label, disabled, children }: SettingRowProps) => (
  <div className="setting-row" role={disabled ? 'group' : undefined} aria-disabled={disabled || undefined}>
    <span className={cn('flex-1', disabled && 'opacity-40')}>{label}</span>
    {children}
  </div>
);
