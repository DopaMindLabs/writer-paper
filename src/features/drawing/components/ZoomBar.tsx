import { Minus, Plus, Scan } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';

export interface ZoomBarProps {
  /** 1 is actual size. */
  zoom: number;
  onZoom: (zoom: number) => void;
  onFit: () => void;
  className?: string;
}

export const ZoomBar = ({ zoom, onZoom, onFit, className }: ZoomBarProps) => (
  <div role="group" aria-label="Zoom" className={cn('bar', className)}>
    <IconButton variant="tool" icon={Minus} label="Zoom out" onClick={() => { onZoom(Math.max(0.1, zoom / 1.25)); }} />
    <button
      type="button"
      className="caption h-[var(--hit)] w-[42px]"
      aria-label={`${Math.round(zoom * 100)}%, back to 100%`}
      onClick={() => { onZoom(1); }}
    >
      {Math.round(zoom * 100)}%
    </button>
    <IconButton variant="tool" icon={Plus} label="Zoom in" onClick={() => { onZoom(Math.min(8, zoom * 1.25)); }} />
    <span className="divider" />
    <IconButton variant="tool" icon={Scan} label="Fit canvas" onClick={onFit} />
  </div>
);
