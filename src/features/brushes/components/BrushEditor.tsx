import { Copy, RotateCcw } from '@dopamindlabs/writer-ui/icons';
import { useState } from 'react';
import { brush, type BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Sections } from '@/shared/components/controls/Sections';
import { Window } from '@/shared/components/controls/Window';
import { brushCatalogue, brushLabel } from '@/features/brushes/data/brushCatalogue';
import { optionNames } from '@/shared/utils/options';
import { BrushPreview } from './BrushPreview';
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
const names = optionNames(brushSections);

export interface BrushEditorProps {
  preset: BrushPreset;
  onChange: (preset: BrushPreset) => void;
  onDuplicate: () => void;
  /** Tablets and phones give it the whole screen. */
  page?: boolean;
  onClose: () => void;
  saved?: readonly BrushPreset[];
  section?: BrushSection;
}

export const BrushEditor = ({ preset, onChange, onDuplicate, onClose, saved = [], section = 'Shape', page }: BrushEditorProps) => {
  const [open, show] = useState(section);
  const Body = brushSections[open];
  const [original] = useState(() => saved.find(b=>b.name===preset.name) ?? preset);
  const presetName = brushCatalogue.find(([id]) => id === preset.name)?.[0];
  return (
    <Window title={brushLabel(preset.name)} page={page} onClose={onClose} className="h-[600px] w-[900px] max-w-full" actions={<>
      <IconButton variant="tool" icon={Copy} label="Duplicate" disabled={saved.length>=256} onClick={onDuplicate} />
      <IconButton variant="tool" icon={RotateCcw} label="Reset" onClick={() => { onChange({...presetName ? brush(presetName) : original, colour:preset.colour}); }} />
    </>}>
      <div className="flex min-h-0 flex-1 overflow-auto max-sm:flex-col">
        <Sections label="Brush settings" items={names} value={open} onChange={show} className="w-36 flex-none border-r border-rule max-sm:flex max-sm:w-full max-sm:overflow-x-auto" />
        <div className="flex w-[360px] flex-none max-sm:w-full max-sm:flex-1 flex-col gap-2.5 overflow-y-auto border-r border-rule px-7 py-6">
          <Body preset={preset} onChange={(fields) => { onChange({ ...preset, ...fields }); }} />
        </div>
        <div role="img" aria-label="How this brush looks" className="flex min-w-60 flex-1 max-md:hidden flex-col justify-around bg-white p-6">
          <BrushPreview preset={preset} width={320} />
          <span className="-rotate-12"><BrushPreview preset={preset} width={320} /></span>
          <span className="w-1/2"><BrushPreview preset={preset} width={160} /></span>
        </div>
      </div>
    </Window>
  );
};
