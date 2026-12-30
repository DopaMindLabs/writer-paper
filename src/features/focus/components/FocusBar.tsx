import { X } from '@dopamindlabs/writer-ui/icons';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';

export interface FocusBarProps {
  goal: string;
  /** Time used so far, from 0 to 1. Leave out when there is no limit. */
  progress?: number;
  onEnd: () => void;
}

/** A thin line shows the time. There are no ticking numbers. */
export const FocusBar = ({ goal, progress, onEnd }: FocusBarProps) => (
  <header className="relative flex min-h-11 items-center bg-[var(--desk)] px-3">
    {progress !== undefined && (
      <span role="progressbar" aria-label="Time used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}
        className="absolute inset-x-0 top-0 h-0.5 bg-rule">
        <span className="block h-full bg-ink" style={{ width: `${progress * 100}%` }} />
      </span>
    )}
    <h1 className="title flex-1 pl-[var(--hit)] text-center text-[15px]">{goal}</h1>
    <IconButton variant="tool" icon={X} label="End focus" onClick={onEnd} className="text-ink-2" />
  </header>
);
