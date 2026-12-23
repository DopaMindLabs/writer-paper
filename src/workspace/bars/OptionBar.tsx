import { Children, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { IconButton } from '../controls/IconButton';
import { optionSets, type Option, type OptionSet } from './optionSets';

export interface OptionBarProps {
  set: OptionSet;
  label: string;
  /** Options that are on. */
  pressed: readonly string[];
  onOption: (label: string) => void;
  /** Extra controls such as hardness or text size. */
  children?: ReactNode;
  className?: string;
}

export const OptionBar = ({ set, label, pressed, onOption, children, className }: OptionBarProps) => (
  <div role="group" aria-label={label} className={cn('bar', className)}>
    {optionSets[set].map((group: readonly Option[], index) => (
      <span key={group[0].label} className="contents">
        {index > 0 && <span className="divider" />}
        {group.map(({ once, ...option }) => (
          <IconButton
            key={option.label}
            {...option}
            pressed={once ? undefined : pressed.includes(option.label)}
            onClick={() => { onOption(option.label); }}
          />
        ))}
      </span>
    ))}
    {Children.toArray(children).length > 0 && <><span className="divider" />{children}</>}
  </div>
);
