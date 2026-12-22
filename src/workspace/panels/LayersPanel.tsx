import { Grid2x2Check, Lock, Plus } from 'lucide-react';
import { useState } from 'react';
import { makeLayer, type DrawingDocument, type Layer } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@/lib/utils';
import { Choice } from '../controls/Choice';
import { IconButton } from '../controls/IconButton';
import { Menu } from '../controls/Menu';
import { Slider } from '../controls/Slider';
import { Window } from '../controls/Window';
import { layerEdits, layerMenu } from './layerEdits';
import { LayerRow } from './LayerRow';

export interface LayersPanelProps {
  drawing: DrawingDocument;
  selected: number;
  onSelect: (index: number) => void;
  /** Runs one change as one undo step. */
  onEdit: (change: (draft: DrawingDocument) => void) => void;
  onClose: () => void;
  className?: string;
}

const blends = {
  Normal: 'source-over', Multiply: 'multiply', Screen: 'screen', Overlay: 'overlay', Darken: 'darken',
  Lighten: 'lighten', 'Soft light': 'soft-light', Colour: 'color', Luminosity: 'luminosity',
} as const satisfies Record<string, Layer['blend']>;
type Blend = keyof typeof blends;
const blendNames = Object.keys(blends) as Blend[];

export const LayersPanel = ({ drawing, selected, onSelect, onEdit, onClose, className }: LayersPanelProps) => {
  const [menu, openMenu] = useState(false);
  const [refused, refuse] = useState('');
  const { layers } = drawing.frames[0];
  const layer = layers[selected];
  const change = (index: number, fields: Partial<Layer>) => {
    onEdit((draft) => { Object.assign(draft.frames[0].layers[index], fields); });
  };
  const run = (label: string) => {
    let next = selected;
    openMenu(false);
    try {
      if (layer.locked && label !== 'Duplicate') throw new Error('Locked');
      onEdit((draft) => { next = layerEdits[label](draft, selected); });
      refuse('');
      onSelect(next);
    } catch {
      refuse(`${label} isn’t possible for ${layer.name}.`);
    }
  };
  const add = () => {
    onEdit((draft) => { draft.frames[0].layers.splice(selected + 1, 0, makeLayer(`Layer ${layers.length + 1}`)); });
    onSelect(selected + 1);
  };
  return (
    <Window title="Layers" onClose={onClose} className={cn('relative', className)}
      actions={<IconButton icon={Plus} label="New layer" disabled={layers.length >= 256} onClick={add} />}>
      <div className="flex flex-none flex-col gap-3.5 border-b border-rule py-3.5 pr-3 pl-4">
        <div className="flex items-center gap-2">
          <Choice label="Blend" disabled={layer.locked} options={blendNames} className="flex-1"
            value={blendNames.find((name) => blends[name] === layer.blend) ?? 'Normal'}
            onChange={(name) => { change(selected, { blend: blends[name] }); }} />
          <IconButton icon={Grid2x2Check} label="Lock transparency" disabled={layer.locked} pressed={layer.alphaLock}
            onClick={() => { change(selected, { alphaLock: !layer.alphaLock }); }} />
          <IconButton icon={Lock} label="Lock layer" pressed={layer.locked}
            onClick={() => { change(selected, { locked: !layer.locked }); }} />
        </div>
        <Slider label="Opacity" disabled={layer.locked} value={Math.round(layer.opacity * 100)} format={(n) => `${n}%`}
          onChange={(value) => { change(selected, { opacity: value / 100 }); }} />
      </div>
      {refused && <p role="alert" className="px-4 pt-3 text-ink">{refused}</p>}
      <ul aria-label="Layers, front to back" className="min-h-0 flex-1 overflow-y-auto py-1.5">
        {layers.map((_, i) => layers.length - 1 - i).map((index) => (
          <LayerRow key={index} {...{ drawing, index }} selected={index === selected} menuOpen={menu}
            onSelect={() => { openMenu(false); onSelect(index); }}
            onVisible={() => { change(index, { visible: !layers[index].visible }); }}
            onMenu={() => { openMenu(!menu); }} />
        ))}
      </ul>
      {menu && (
        <div className="float absolute right-3 bottom-3 z-1 max-h-[calc(100%-24px)] w-60 overflow-y-auto">
          <Menu label={`${layer.name} options`} groups={layerMenu} onSelect={run} />
        </div>
      )}
    </Window>
  );
};
