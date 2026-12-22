import { Button, type ButtonProps } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

/** Text button for the foot of a window and the main action on a page. */
export const Action = ({ kind = 'secondary', className, ...props }: ButtonProps) => (
  <Button
    kind={kind}
    className={cn('h-[var(--control)] tracking-normal', kind === 'secondary' && 'border-rule', className)}
    {...props}
  />
);
