import { Type } from 'lucide-react';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { DrawingImage } from '../DrawingImage';

/** A layer of text shows a T, because words are unreadable this small. */
export const LayerThumbnail = ({ drawing, index }: { drawing: DrawingDocument; index: number }) => {
  const { marks, label } = drawing.frames[0].layers[index];
  const words = marks.length > 0 && marks.every(({ kind }) => kind === 'text');
  return (
    <span
      aria-hidden="true"
      className="grid h-[34px] w-12 flex-none place-items-center overflow-hidden border border-rule text-[#111]"
      style={{ background: words ? '#fff' : 'var(--check)', borderLeft: label && `3px solid ${label}` }}
    >
      {words ? <Type className="size-4" /> : <DrawingImage drawing={drawing} width={48} layer={index} />}
    </span>
  );
};
