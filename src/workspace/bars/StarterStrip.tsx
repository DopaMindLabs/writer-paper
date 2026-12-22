import { Shuffle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from '../controls/IconButton';
import { DrawingImage } from '../DrawingImage';
import { starterNames, starterPreviews, type StarterName } from '../starters';

export interface StarterStripProps {
  value: StarterName;
  onChange: (name: StarterName) => void;
  onShuffle: () => void;
  className?: string;
}

/** Sits under a new canvas and goes away with the first stroke. */
export const StarterStrip = ({ value, onChange, onShuffle, className }: StarterStripProps) => (
  <div className={cn('bar max-w-full gap-3 p-3', className)}>
    <div role="group" aria-label="Start with" className="flex min-w-0 gap-3 overflow-x-auto p-0.5">
      {starterNames.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === value}
          onClick={() => { onChange(name); }}
          className={cn('caption w-[88px] flex-none text-left', name === value && 'font-medium text-ink')}
        >
          <span className={cn('mb-1.5 block outline', name === value ? 'outline-2 outline-ink' : 'outline-rule')}>
            <DrawingImage drawing={starterPreviews[name]} width={88} />
          </span>
          {name}
        </button>
      ))}
    </div>
    <IconButton icon={Shuffle} label="Another one" onClick={onShuffle} />
  </div>
);
