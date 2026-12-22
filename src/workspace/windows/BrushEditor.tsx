import { Copy, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { brush, type BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import { IconButton } from '../controls/IconButton';
import { Sections } from '../controls/Sections';
import { Window } from '../controls/Window';
import { brushCatalogue, brushLabel } from '../brushCatalogue';
import { BrushPreview } from '../panels/BrushPreview';
import { BrushPen } from './BrushPen';
import { BrushShape } from './BrushShape';
import { BrushTexture } from './BrushTexture';
import { BrushVariation } from './BrushVariation';

export interface BrushSectionProps {
  preset: BrushPreset;
  onChange: (fields: Partial<BrushPreset>) => void;
}

export const brushSections = { Shape: BrushShape, Texture: BrushTexture, Pen: BrushPen, Variation: BrushVariation };
export type BrushSection = keyof typeof brushSections;
const names = Object.keys(brushSections) as BrushSection[];

export interface BrushEditorProps {
  preset: BrushPreset;
  onChange: (preset: BrushPreset) => void;
  onDuplicate: () => void;
  onClose: () => void;
  section?: BrushSection;
}

export const BrushEditor = ({ preset, onChange, onDuplicate, onClose, section = 'Shape' }: BrushEditorProps) => {
  const [open, show] = useState(section);
  const Body = brushSections[open];
  const [original] = useState(preset);
  const presetName = brushCatalogue.find(([id]) => id === preset.name)?.[0];
  return (
    <Window title={brushLabel(preset.name)} onClose={onClose} className="h-[600px] w-[900px] max-w-full" actions={<>
      <IconButton icon={Copy} label="Duplicate" onClick={onDuplicate} />
      <IconButton icon={RotateCcw} label="Reset" onClick={() => { onChange(presetName ? brush(presetName) : original); }} />
    </>}>
      <div className="flex min-h-0 flex-1 overflow-auto">
        <Sections label="Brush settings" items={names} value={open} onChange={show} className="w-36 flex-none border-r border-rule" />
        <div className="flex w-[360px] flex-none flex-col gap-2.5 overflow-y-auto border-r border-rule px-7 py-6">
          <Body preset={preset} onChange={(fields) => { onChange({ ...preset, ...fields }); }} />
        </div>
        <div role="img" aria-label="How this brush looks" className="flex min-w-60 flex-1 flex-col justify-around bg-white p-6">
          <BrushPreview preset={preset} width={320} />
          <span className="-rotate-12"><BrushPreview preset={preset} width={320} /></span>
          <span className="w-1/2"><BrushPreview preset={preset} width={160} /></span>
        </div>
      </div>
    </Window>
  );
};
