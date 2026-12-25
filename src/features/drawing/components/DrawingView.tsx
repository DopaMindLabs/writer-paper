import { useRef, type PointerEvent } from 'react';
import type { Sample } from '@dopamindlabs/writer-paper/drawing';
import { useRendered, type RenderSettings } from '@/shared/hooks/useRendered';

export interface DrawingViewProps extends RenderSettings {
  label: string;
  /** Colour and width of the line shown until the engine paints the finished stroke. */
  ink: { colour: string; width: number };
  /** Leave out to make the canvas read only. */
  onStroke?: (samples: Sample[]) => void;
}

const sample = (event: PointerEvent<HTMLCanvasElement>, width: number): Sample => {
  const box = event.currentTarget.getBoundingClientRect();
  const scale = width / (box.width || 1);
  return {
    x: (event.clientX - box.left) * scale,
    y: (event.clientY - box.top) * scale,
    pressure: event.pointerType === 'pen' ? event.pressure : 0.5,
  };
};

export const DrawingView = ({ label, ink, onStroke, ...settings }: DrawingViewProps) => {
  const stroke = useRef<Sample[] | null>(null);
  const picture = useRendered(settings);
  const { width, height } = settings.drawing;

  const trace = (canvas: HTMLCanvasElement, points: Sample[]) => {
    const context = canvas.getContext('2d');
    if (!context) return;
    Object.assign(context, { strokeStyle: ink.colour, lineWidth: ink.width, lineCap: 'round', lineJoin: 'round' });
    context.beginPath();
    for (const { x, y } of points.slice(-2)) context.lineTo(x, y);
    context.stroke();
  };
  const finish = (event: PointerEvent<HTMLCanvasElement>) => {
    const points = stroke.current;
    stroke.current = null;
    event.currentTarget.getContext('2d')?.clearRect(0, 0, width, height);
    if (points && event.type === 'pointerup') onStroke?.(points);
  };
  return (
    <div className="relative bg-white shadow-[0_0_0_1px_var(--rule)]" style={{ aspectRatio: `${width} / ${height}` }}>
      <canvas ref={picture} role="img" aria-label={label} className="absolute inset-0 size-full" />
      <canvas
        aria-hidden="true"
        {...{ width, height }}
        className={`absolute inset-0 size-full touch-none ${onStroke ? 'cursor-crosshair' : 'pointer-events-none'}`}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          stroke.current = [sample(event, width)];
        }}
        onPointerMove={(event) => {
          if (!stroke.current) return;
          stroke.current.push(sample(event, width));
          trace(event.currentTarget, stroke.current);
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
      />
    </div>
  );
};
