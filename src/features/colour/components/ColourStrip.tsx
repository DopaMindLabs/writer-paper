import { cn } from '@dopamindlabs/writer-ui/cn';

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
      <button
        key={colour}
        type="button"
        aria-label={colour}
        title={colour}
        aria-pressed={colour === value}
        onClick={() => { onChange(colour); }}
        style={{ background: colour }}
        className="relative h-full min-w-0 flex-1 aria-pressed:shadow-[inset_0_0_0_2px_#fff,0_0_0_2px_var(--ink)]"
      />
    ))}
  </div>
);
