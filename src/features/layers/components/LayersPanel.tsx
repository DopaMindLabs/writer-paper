import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { Eclipse, FolderPlus, Grid2x2Check, ImagePlus, Lock, Plus } from '@dopamindlabs/writer-ui/icons';
import { useState, type ReactNode } from 'react';
import { makeLayer, type Coord, type DrawingDocument, type Layer } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Menu } from '@/shared/components/controls/Menu';
import { Slider } from '@/shared/components/controls/Slider';
import { Window } from '@/shared/components/controls/Window';
import { BlendChoice } from './BlendChoice';
import { editLayer, layerMenu, type LayerAction } from '@/features/layers/services/layerEdits';
import { LayerList } from './LayerList';
import { LayerGroup } from './LayerGroup';

export interface LayersPanelProps {
  drawing: DrawingDocument;
  selected: number;
  selection?: Coord[];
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
    {(['Layers','Elements'] as const).map(name=><ButtonBase key={name} aria-current={name===panel || undefined}
      className="layer-tab min-h-[var(--hit)] text-ink-2 aria-current:font-medium aria-current:text-ink"
      onClick={()=>{if (name!==panel) onPanel(name);}}>{name}</ButtonBase>)}
  </span>;
}

export const LayersPanel = (props:LayersPanelProps) => {
  const { drawing, frame = 0, selected, onSelect, onEdit, onClose, onChangeLayers, className }=props;
  const [grouping,group] = useState(false);
  const [menu, openMenu] = useState(false);
  const [refused, refuse] = useState('');
  const { layers } = drawing.frames[frame];
  const layer = layers[selected];
  const change = (fields:Partial<Layer>) => {
    onEdit((draft) => { Object.assign(draft.frames[frame].layers[selected], fields); });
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
      actions={<><IconButton variant="tool" icon={Plus} label="New layer" disabled={layers.length >= 256} onClick={add} />
        <IconButton variant="tool" icon={FolderPlus} label="New group" active={grouping} onClick={()=>group(!grouping)}/>
        {props.onPicture && <IconButton variant="tool" icon={ImagePlus} label="Picture as layer" onClick={props.onPicture}/>}</>}>
      {grouping && <LayerGroup key={selected} group={layer.group} onChange={value=>{change({group:value});group(false);}}/>}
      <div className="flex flex-none flex-col gap-3.5 border-b border-rule py-3.5 pr-3 pl-4">
        <div className="flex items-center gap-2">
          <BlendChoice disabled={layer.locked} value={layer.blend} onChange={blend => change({blend})}/>
          <IconButton variant="tool" icon={Grid2x2Check} label="Lock transparency" active={layer.alphaLock}
            onClick={() => { change({ alphaLock: !layer.alphaLock }); }} />
          <IconButton variant="tool" icon={Eclipse} label="Mask selection" active={!!layer.mask}
            disabled={layer.locked || !(props.selection || layer.mask)} onClick={()=>change({mask:layer.mask?undefined:props.selection})}/>
          <IconButton variant="tool" icon={Lock} label="Lock layer" active={layer.locked}
            onClick={() => { change({ locked: !layer.locked }); }} />
        </div>
        <Slider label="Opacity" track="opacity" colour="#111111" disabled={layer.locked} value={Math.round(layer.opacity * 100)} format={(n) => `${n}%`}
          onChange={(value) => { change({ opacity: value / 100 }); }} />
      </div>
      {refused && <p role="alert" className="px-4 pt-3 text-ink">{refused}</p>}
      <LayerList {...{drawing,onEdit,frame,onSelect,selected,menu,openMenu}}/>
      {menu && (
        <div className="float absolute right-3 bottom-3 z-1 max-h-[calc(100%-24px)] w-60 overflow-y-auto">
          <Menu label={`${layer.name} options`} groups={layerMenu} onSelect={run} />
        </div>
      )}
    </Window>
  );
};
