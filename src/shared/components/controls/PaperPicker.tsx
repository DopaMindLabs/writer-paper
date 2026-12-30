import type { Paper } from '@dopamindlabs/writer-paper/drawing';
import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { paperPattern, paperStyles } from '@/shared/utils/paperPattern';

export interface PaperPickerProps {
  value: Paper['style'];
  onChange: (style: Paper['style']) => void;
  className?: string;
}

/** Paper is a setting that can change while drawing. It is kept apart from the drawing. */
export const PaperPicker = ({ value, onChange, className }: PaperPickerProps) => (
  <div role="group" aria-label="Paper" className={cn('grid grid-cols-4 gap-2', className)}>
    {paperStyles.map(([style, label]) => (
      <ButtonBase
        key={style}
        aria-pressed={style === value}
        onClick={() => { onChange(style); }}
        className={cn('caption text-left', style === value && 'font-medium text-ink')}
      >
        <span
          aria-hidden="true"
          style={paperPattern(style, 10)}
          className={cn(
            'mb-1.5 block h-12 bg-white outline',
            style === value ? 'outline-2 outline-ink' : 'outline-rule',
          )}
        />
        {label}
      </ButtonBase>
    ))}
  </div>
);
