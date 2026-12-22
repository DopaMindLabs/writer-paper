import { cn } from '@/lib/utils';
import { UprightSlider } from './UprightSlider';

export interface SizeBarProps {
  size: number;
  opacity: number;
  onSize: (value: number) => void;
  onOpacity: (value: number) => void;
  className?: string;
}

export const SizeBar = ({ size, opacity, onSize, onOpacity, className }: SizeBarProps) => (
  <div role="group" aria-label="Size and opacity" className={cn('bar flex-col gap-2 px-0.5 py-2', className)}>
    <UprightSlider label="Size" kind="size" value={size} onChange={onSize} />
    <span className="h-px w-2.5 bg-rule" />
    <UprightSlider label="Opacity" kind="fade" value={opacity} onChange={onOpacity} />
  </div>
);
