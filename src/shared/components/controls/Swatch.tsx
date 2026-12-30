import { cn } from '@dopamindlabs/writer-ui/cn';
import { Swatch as WriterSwatch, type SwatchProps } from '@dopamindlabs/writer-ui/Swatch';

/** Match Paper's picture tiles with a single outline around the chosen colour. */
export const Swatch = ({ className, ...props }: SwatchProps) => (
  <WriterSwatch
    {...props}
    className={cn('focus-visible:border-0', props.selected && 'border-0 shadow-none outline-2 outline-ink', className)}
  />
);
