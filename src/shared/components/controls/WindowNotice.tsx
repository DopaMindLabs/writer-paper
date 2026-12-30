import { TriangleExclamationPoint } from '@dopamindlabs/writer-ui/icons';

/** A failure in the foot of a window. The window's black button is the way to try again. */
export const WindowNotice = ({ message }: { message: string }) => (
  <p className="window-notice flex min-w-0 items-center gap-2 text-ink" role="alert">
    <TriangleExclamationPoint aria-hidden="true" className="size-[var(--glyph)] shrink-0 text-[var(--warn)]" strokeWidth={1.5} />
    <span className="min-w-0 wrap-anywhere">{message}</span>
  </p>
);
