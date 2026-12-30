import { TriangleExclamationPoint } from '@dopamindlabs/writer-ui/icons';
import { Action } from './Action';

export interface NoticeProps {
  message: string;
  /** A window can supply its own action on the right of the footer. */
  action?: { label: string; run: () => void };
  undo?: boolean;
}

export const Notice = ({ message, action, undo }: NoticeProps) => (
  <div className="notice flex min-w-0 items-center gap-2 text-ink" role={undo ? 'status' : 'alert'}>
    {!undo && <TriangleExclamationPoint aria-hidden="true" className="size-[var(--glyph)] shrink-0 text-[var(--warn)]" strokeWidth={1.5} />}
    <span className="min-w-0 wrap-anywhere">{message}</span>
    {action && <Action className="shrink-0" onClick={action.run}>{action.label}</Action>}
  </div>
);
