import type { KeyboardEvent } from 'react';
import type { IconSource } from '@dopamindlabs/writer-ui/Icon';
import { MenuItem } from '@dopamindlabs/writer-ui/MenuItem';
import { cn } from '@dopamindlabs/writer-ui/cn';

export interface MenuEntry<Label extends string = string> {
  readonly icon: IconSource;
  readonly label: Label;
  readonly shortcut?: string;
}

export interface MenuProps<Label extends string = string> {
  readonly label: string;
  /** A thin line separates the groups. */
  readonly groups: readonly (readonly MenuEntry<Label>[])[];
  readonly onSelect: (label: Label) => void;
  readonly current?: string;
  readonly className?: string;
}

const steps: Record<string, (index: number, last: number) => number> = {
  ArrowDown: (index, last) => (index === last ? 0 : index + 1),
  ArrowUp: (index, last) => (index <= 0 ? last : index - 1),
  Home: () => 0,
  End: (_, last) => last,
};

const move = (event: KeyboardEvent<HTMLElement>) => {
  const step = steps[event.key];
  if (!step) return;
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role=menuitem]')];
  event.preventDefault();
  items[step(items.findIndex((item) => item === document.activeElement), items.length - 1)]?.focus();
};

export const Menu = <Label extends string>({ label, groups, onSelect, current, className }: MenuProps<Label>) => (
  <div role="menu" tabIndex={-1} aria-label={label} onKeyDown={move} className={cn('py-1.5', className)}>
    {groups.filter((group) => group.length).map((group, index) => (
      <div role="group" key={group[0].label} className={index ? 'mt-1.5 border-t border-rule pt-1.5' : ''}>
        {group.map(({ icon, label: name, shortcut }) => (
          <MenuItem
            key={name}
            role="menuitem"
            icon={icon}
            label={name}
            shortcut={shortcut && <span aria-hidden="true">{shortcut}</span>}
            aria-current={name === current || undefined}
            onClick={() => onSelect(name)}
            className={cn('min-h-[max(30px,var(--hit))] py-0 [&_svg]:size-[var(--glyph)]', name === current && 'chosen-row')}
          />
        ))}
      </div>
    ))}
  </div>
);
