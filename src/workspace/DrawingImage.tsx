import { cn } from '@/lib/utils';
import { useRendered, type RenderSettings } from './useRendered';

export interface DrawingImageProps extends RenderSettings {
  /** Leave out when the text beside it already names the drawing. */
  label?: string;
  className?: string;
}

/** A still picture of a drawing, painted by the same engine as the canvas. */
export const DrawingImage = ({ label, className, ...settings }: DrawingImageProps) => {
  const node = useRendered(settings);
  const { width, height } = settings.drawing;
  return (
    <canvas
      ref={node}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label || undefined}
      className={cn('block h-auto w-full', className)}
      style={{ aspectRatio: `${width} / ${height}` }}
    />
  );
};
