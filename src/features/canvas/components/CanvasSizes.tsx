import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { canvasPresets, type CanvasPreset } from '@/features/canvas/data/canvasPresets';

export interface CanvasSizesProps {
  value: string | null;
  onChange: (preset: CanvasPreset) => void;
}

export const CanvasSizes = ({ value, onChange }: CanvasSizesProps) => (
  <div role="group" aria-label="Sizes" className="page-list w-[clamp(200px,32vw,300px)] flex-none max-md:flex max-md:w-full max-md:overflow-x-auto border-r border-rule bg-paper-2 py-3">
    {canvasPresets.map((preset) => {
      const scale = 28 / Math.max(preset.width, preset.height);
      return (
        <ButtonBase key={preset.name} aria-pressed={preset.name === value} onClick={() => { onChange(preset); }}
          className={cn('flex w-full items-center max-md:w-auto max-md:flex-none max-md:flex-col max-md:gap-1 gap-3.5 px-4 py-2 text-left', preset.name === value && 'chosen-row')}>
          <span className="grid h-7 w-10 place-items-center" aria-hidden="true">
            <span className="border border-current" style={{ width: preset.width * scale, height: preset.height * scale }} />
          </span>
          <span className="flex-1">{preset.name}</span>{' '}
          <span className="text-xs">{preset.width} × {preset.height}{preset.unit === 'mm' && ' mm'}</span>
        </ButtonBase>
      );
    })}
  </div>
);
