import type { ReactNode } from 'react';

export interface SettingGroupProps {
  title: string;
  children: ReactNode;
}

export const SettingGroup = ({ title, children }: SettingGroupProps) => (
  <section aria-label={title} className="setting-group">
    <h3 className="caption">{title}</h3>
    {children}
  </section>
);
