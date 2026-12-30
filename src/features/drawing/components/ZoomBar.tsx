import { Minus, Plus, Scan } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { zoomIn, zoomOut } from '@/editor/view';

export interface ZoomBarProps {
  /** 1 is actual size. */
  zoom: number;
  onZoom: (zoom: number) => void;
  onFit: () => void;
  className?: string;
}

export const ZoomBar = ({ zoom, onZoom, onFit, className }: ZoomBarProps) => (
  <div role="group" aria-label="Zoom" className={cn('bar', className)}>
    <IconButton variant="tool" icon={Minus} label="Zoom out" onClick={() => onZoom(zoomOut(zoom))} />
    <ButtonBase
      className="caption h-[var(--hit)] w-[42px]"
      title="Back to 100%"
      aria-label={`${Math.round(zoom * 100)}%, back to 100%`}
      onClick={() => onZoom(1)}
    >
      {Math.round(zoom * 100)}%
    </ButtonBase>
    <IconButton variant="tool" icon={Plus} label="Zoom in" onClick={() => onZoom(zoomIn(zoom))} />
    <span className="divider" />
    <IconButton variant="tool" icon={Scan} label="Fit canvas" onClick={onFit} />
  </div>
);
