import { useMemo } from 'react';
import { brush, drawStroke, newCanvas, type BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import { DrawingImage } from '@/shared/components/DrawingImage';
import { Chips } from '@/shared/components/controls/Chips';
import { Slider } from '@/shared/components/controls/Slider';
import { optionNames } from '@/shared/utils/options';

const pens = { Pen:'pen', Pencil:'graphite', Marker:'marker' } as const;
const choices = optionNames(pens);
const wave = Array.from({length:80}, (_, i) => ({
  x:12 + i * 236 / 79, y:32 - Math.sin((i / 79 - 0.08) * Math.PI * 2) * 16, pressure:1,
}));

function sample(preset:BrushPreset) {
  const drawing = newCanvas({width:260, height:64});
  const { marks } = drawing.frames[0].layers[0];
  if (preset.tip === 'erase' || preset.tip === 'smudge') {
    marks.push(drawStroke([{x:50,y:32},{x:160,y:32}], brush('pen',{width:80,colour:'#737373'})));
  }
  marks.push(drawStroke(wave,preset));
  return drawing;
}

export interface SizePanelProps {
  preset: BrushPreset;
  onChange: (preset:BrushPreset) => void;
  minimal?: boolean;
}

export const SizePanel = ({ preset, onChange, minimal }: SizePanelProps) => {
  const drawing = useMemo(() => sample(preset), [preset]);
  const chosen = choices.find(name => pens[name] === preset.name);
  return (
    <div className="flex flex-col gap-1 p-4">
      <h2 className="mb-1 font-medium">{minimal ? 'Pen' : 'Size and opacity'}</h2>
      {minimal && <Chips label="Pen" options={choices} value={chosen ?? []} className="mb-2 [&>button]:flex-1"
        onChange={name => onChange(brush(pens[name], {colour:preset.colour}))}/>}
      <DrawingImage drawing={drawing} width={328} label="Stroke at this size and opacity" />
      <Slider label="Size" track="wedge" min={1} max={100} step={0.5}
        value={preset.width} format={n => n+' px'} onChange={width => onChange({...preset,width})}/>
      <Slider label="Opacity" track="opacity" colour={preset.colour} min={1} value={Math.round(preset.opacity*100)}
        format={n => n+'%'} onChange={n => onChange({...preset,opacity:n/100})}/>
    </div>
  );
};
