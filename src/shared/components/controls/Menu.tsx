import type { KeyboardEvent } from 'react';
import type { LucideIcon } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';

export interface MenuEntry<Label extends string = string> {
  readonly icon: LucideIcon;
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
        {group.map(({ icon: Icon, label: name, shortcut }) => (
          <button
            key={name}
            type="button"
            role="menuitem" aria-current={name===current || undefined}
            onClick={() => { onSelect(name); }}
            className={cn('list-row flex min-h-[max(30px,var(--hit))] w-full items-center gap-2.5 px-3.5 text-left text-ink-2 hover:bg-[var(--chosen)] hover:text-ink', name===current && 'chosen-row')}
          >
            <Icon aria-hidden="true" strokeWidth={1.5} className="size-[var(--glyph)]" />
            <span className="flex-1">{name}</span>
            {shortcut && <span aria-hidden="true" className="text-xs">{shortcut}</span>}
          </button>
        ))}
      </div>
    ))}
  </div>
);
