import type { CSSProperties } from 'react';
import type { Paper } from '@dopamindlabs/writer-paper/drawing';

export const paperStyles = [
  ['blank', 'Blank'], ['dots', 'Dots'], ['grid', 'Grid'], ['ruled', 'Ruled'],
] as const satisfies readonly (readonly [Paper['style'], string])[];

const line = '#b4bcc6';

/** Small previews only. The drawing engine paints paper on the canvas. */
export const paperPattern = (style: Paper['style'], spacing: number): CSSProperties => {
  const backgroundSize = `${spacing}px ${spacing}px`;
  if (style === 'dots') return {
    backgroundImage: `radial-gradient(circle, ${line} 1px, transparent 1.5px)`, backgroundSize,
  };
  if (style === 'grid') return {
    backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
    backgroundSize,
  };
  if (style === 'ruled') return {
    backgroundImage: `linear-gradient(transparent ${spacing - 1}px, ${line} 1px)`, backgroundSize,
  };
  return {};
};
