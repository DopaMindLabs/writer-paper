import { cn } from '@dopamindlabs/writer-ui/cn';
import { Swatch } from '@dopamindlabs/writer-ui/Swatch';

export interface ColourStripProps {
  name: string;
  colours: readonly string[];
  value?: string;
  onChange: (colour: string) => void;
  className?: string;
}

/** A palette as one unbroken row. Also an optional bar beside the drawing. */
export const ColourStrip = ({ name, colours, value, onChange, className }: ColourStripProps) => (
  <div role="group" aria-label={name} className={cn('flex h-[var(--hit)]', className)}>
    {colours.map((colour) => (
      <Swatch
        key={colour}
        colour={colour}
        label={colour}
        selected={colour === value}
        onSelect={() => onChange(colour)}
        className="relative size-full min-w-0 flex-1 border-0 aria-pressed:shadow-[inset_0_0_0_2px_#fff,0_0_0_2px_var(--ink)]"
      />
    ))}
  </div>
);
