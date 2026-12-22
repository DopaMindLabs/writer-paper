import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: LucideIcon;
  label: string;
  /** Leave out for one-off actions. Set for a tool or setting that stays on. */
  pressed?: boolean;
}

export const IconButton = ({ icon: Icon, label, pressed, className, ...props }: IconButtonProps) => (
  <Button
    kind="bare"
    size="none"
    aria-label={label}
    title={label}
    aria-pressed={pressed}
    className={cn(
      'size-[var(--hit)] flex-none gap-0',
      pressed ? 'bg-ink text-paper' : 'text-ink-3 enabled:hover:text-ink',
      className,
    )}
    {...props}
  >
    <Icon aria-hidden="true" strokeWidth={1.5} className="size-[var(--glyph)]" />
  </Button>
);
