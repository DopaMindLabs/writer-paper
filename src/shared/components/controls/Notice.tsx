import { Toast } from '@dopamindlabs/writer-ui/Toast';

export interface NoticeProps {
  message: string;
  action?: { label: string; run: () => void };
  undo?: boolean;
}

/** A failure, or a deletion that can be undone. The header or panel around it sets its place. */
export const Notice = ({ message, action, undo }: NoticeProps) => (
  <Toast
    className="notice"
    kind={undo ? 'info' : 'error'}
    role={undo ? 'status' : 'alert'}
    title={message}
    action={action?.label}
    onAction={action?.run}
  />
);
