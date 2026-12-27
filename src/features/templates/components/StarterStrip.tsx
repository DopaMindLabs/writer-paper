import { Image, LayoutTemplate, Shuffle } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { DrawingImage } from '@/shared/components/DrawingImage';
import { starterPreviews, type StarterName } from '@/features/templates/data/starters';

export interface StarterStripProps {
  value: StarterName;
  onChange: (name: StarterName) => void;
  onShuffle: () => void;
  onPicture: () => void;
  templates: string[];
  onTemplate: (index: number) => void;
  className?: string;
}

/** Sits under a new canvas and goes away with the first stroke. */
export const StarterStrip = ({ value, onChange, onShuffle, onPicture, templates, onTemplate, className }: StarterStripProps) => (
  <div className={cn('bar max-w-full gap-3 p-3', className)}>
    <div role="group" aria-label="Start with" className="flex min-w-0 gap-3 overflow-x-auto p-0.5">
      {starterPreviews.map(({ name, drawing }) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === value}
          onClick={() => { onChange(name); }}
          className={cn('caption w-[88px] flex-none text-left', name === value && 'font-medium text-ink')}
        >
          <span className={cn('mb-1.5 block outline', name === value ? 'outline-2 outline-ink' : 'outline-rule')}>
            <DrawingImage drawing={drawing} width={88} />
          </span>
          {name}
        </button>
      ))}
      <button type="button" className="starter-extra" onClick={onPicture}><Image aria-hidden="true"/>Picture</button>
      <label className="starter-extra"><LayoutTemplate aria-hidden="true"/>Template
        <select aria-label="Template" value="" onChange={event => onTemplate(event.currentTarget.selectedIndex - 1)}>
          <option value="" disabled>Template</option>
          {templates.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
    </div>
    <IconButton variant="tool" icon={Shuffle} label="Another one" onClick={onShuffle} />
  </div>
);
