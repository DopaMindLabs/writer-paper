import { Grid2x2Check, ImagePlus, Lock, Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { makeLayer, type DrawingDocument, type Layer } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@/lib/utils';
import { IconButton } from '../controls/IconButton';
import { Menu } from '../controls/Menu';
import { Slider } from '../controls/Slider';
import { Window } from '../controls/Window';
import { BlendChoice } from './BlendChoice';
import { editLayer, layerMenu, type LayerAction } from './layerEdits';
import { LayerRow } from './LayerRow';

export interface LayersPanelProps {
  drawing: DrawingDocument;
  selected: number;
  frame?: number;
  onChangeLayers?: () => void;
  onSelect: (index: number) => void;
  /** Runs one change as one undo step. */
  onEdit: (change: (draft: DrawingDocument) => void) => void;
  onClose: () => void;
  className?: string;
  panel?:'Layers'|'Elements';
  onPanel?:(panel:'Layers'|'Elements')=>void;
  onPicture?:()=>void;
  elements?:ReactNode;
}

function tabs({panel='Layers',onPanel}:LayersPanelProps) {
  if (!onPanel) return 'Layers';
  return <span className="flex gap-3 font-sans text-[13px]">
    {(['Layers','Elements'] as const).map(name=><button key={name} aria-current={name===panel || undefined}
      className="layer-tab min-h-[var(--hit)] text-ink-2 aria-current:font-medium aria-current:text-ink"
      onClick={()=>{if (name!==panel) onPanel(name);}}>{name}</button>)}
  </span>;
}

export const LayersPanel = (props:LayersPanelProps) => {
  const { drawing, frame = 0, selected, onSelect, onEdit, onClose, onChangeLayers, className }=props;
  const [menu, openMenu] = useState(false);
  const [refused, refuse] = useState('');
  const { layers } = drawing.frames[frame];
  const layer = layers[selected];
  const change = (index: number, fields: Partial<Layer>) => {
    onEdit((draft) => { Object.assign(draft.frames[frame].layers[index], fields); });
  };
  const run = (label: LayerAction) => {
    let next = selected;
    openMenu(false);
    try {
      onEdit((draft) => { next = editLayer(draft, { frame, index:selected }, label); });
      refuse('');
      onSelect(next);
      onChangeLayers?.();
    } catch {
      refuse(`${label} is not possible for ${layer.name}.`);
    }
  };
  const add = () => {
    onEdit((draft) => { draft.frames[frame].layers.push(makeLayer(`Layer ${layers.length + 1}`)); });
    onSelect(layers.length);
    onChangeLayers?.();
  };
  if (props.panel==='Elements') return <Window title={tabs(props)} className={className} onClose={onClose}>{props.elements}</Window>;
  return (
    <Window title={tabs(props)} onClose={onClose} className={cn('relative', className)}
      actions={<><IconButton icon={Plus} label="New layer" disabled={layers.length >= 256} onClick={add} />
        {props.onPicture && <IconButton icon={ImagePlus} label="Picture as layer" onClick={props.onPicture}/>}</>}>
      <div className="flex flex-none flex-col gap-3.5 border-b border-rule py-3.5 pr-3 pl-4">
        <div className="flex items-center gap-2">
          <BlendChoice disabled={layer.locked} value={layer.blend} onChange={blend => change(selected, {blend})}/>
          <IconButton icon={Grid2x2Check} label="Lock transparency" pressed={layer.alphaLock}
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
          <LayerRow key={index} {...{ drawing, index, frame }} selected={index === selected} menuOpen={menu}
            onSelect={() => { openMenu(false); onSelect(index); }}
            onVisible={() => { change(index, { visible: !layers[index].visible }); }}
            onMenu={() => { onSelect(index); openMenu(index !== selected || !menu); }} />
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
