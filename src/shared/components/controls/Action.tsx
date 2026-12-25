import { Button, type ButtonProps } from '@dopamindlabs/writer-ui/Button';
import { cn } from '@dopamindlabs/writer-ui/cn';

/** Text button for the foot of a window and the main action on a page. */
export const Action = ({ kind = 'secondary', className, ...props }: ButtonProps) => (
  <Button
    kind={kind}
    className={cn('h-[var(--control)] tracking-normal', kind === 'secondary' && 'border-rule', className)}
    {...props}
  />
);
