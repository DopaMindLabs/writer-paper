import { useMemo } from 'react';
import {
  brush, drawStroke, newCanvas, type BrushPreset, type DrawingDocument,
} from '@dopamindlabs/writer-paper/drawing';
import { DrawingImage } from '@/shared/components/DrawingImage';

const size = { width: 260, height: 60 };
const wave = Array.from({ length: 60 }, (_, index) => ({
  x: 18 + (index / 59) * 224,
  y: 30 - Math.sin((index / 59) * Math.PI * 2) * 11,
  pressure: 0.35 + 0.5 * Math.sin((index / 59) * Math.PI),
}));

const sampleOf = (preset: BrushPreset): DrawingDocument => {
  const doc = newCanvas({ ...size, background: 'transparent' });
  const marks = doc.frames[0].layers[0].marks;
  // Smudge moves paint that is already there, so give it some.
  if (preset.tip === 'smudge') marks.push(drawStroke(wave.slice(0, 34), brush('airbrush', { width: 22, flow: 0.5 })));
  marks.push(drawStroke(wave, { ...preset, colour: '#444444', width: Math.min(26, Math.max(2.5, preset.width)) }));
  return doc;
};

/** A grey stroke, so the shape and texture stand out and not the colour. */
export const BrushPreview = ({ preset, width = 130 }: { preset: BrushPreset; width?: number }) => {
  const drawing = useMemo(() => sampleOf(preset), [preset]);
  return (
    <span className="brush-preview block">
      <DrawingImage drawing={drawing} width={width} />
    </span>
  );
};
