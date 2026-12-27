import { Children, type ReactNode } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { optionSets, type Option, type OptionSet } from '@/features/drawing/data/optionSets';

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
          <IconButton variant="tool"
            key={option.label}
            {...option}
            active={once ? undefined : pressed.includes(option.label)}
            onClick={() => { onOption(option.label); }}
          />
        ))}
      </span>
    ))}
    {Children.toArray(children).length > 0 && <><span className="divider" />{children}</>}
  </div>
);
