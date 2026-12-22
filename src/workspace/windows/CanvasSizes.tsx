import { cn } from '@/lib/utils';
import { canvasPresets, type CanvasPreset } from './canvasPresets';

export interface CanvasSizesProps {
  value: string | null;
  onChange: (preset: CanvasPreset) => void;
}

export const CanvasSizes = ({ value, onChange }: CanvasSizesProps) => (
  <div role="group" aria-label="Sizes" className="w-[300px] flex-none border-r border-rule bg-paper-2 py-3">
    {canvasPresets.map((preset) => {
      const scale = 28 / Math.max(preset.width, preset.height);
      return (
        <button key={preset.name} type="button" aria-pressed={preset.name === value} onClick={() => { onChange(preset); }}
          className={cn('flex w-full items-center gap-3.5 px-4 py-2 text-left', preset.name === value && 'bg-ink text-paper')}>
          <span className="grid h-7 w-10 place-items-center" aria-hidden="true">
            <span className="border border-current" style={{ width: preset.width * scale, height: preset.height * scale }} />
          </span>
          <span className="flex-1">{preset.name}</span>
          <span className="text-xs">{preset.width} × {preset.height}{preset.unit === 'mm' && ' mm'}</span>
        </button>
      );
    })}
  </div>
);
