import {
  ArrowDownToLine, ArrowDown, ArrowUp, CornerLeftDown, Copy, Eraser, FlipHorizontal2, FlipVertical2, Trash2,
} from 'lucide-react';
import {
  deleteLayer, duplicateLayer, moveLayer, transform, type DrawingDocument,
} from '@dopamindlabs/writer-paper/drawing';
import { mergeDown } from '@dopamindlabs/writer-paper/drawing/export';
import type { MenuEntry } from '../controls/Menu';

export const layerMenu = [
  [
    { icon: Copy, label: 'Duplicate', shortcut: '⌘J' }, { icon: ArrowUp, label: 'Move up' },
    { icon: ArrowDown, label: 'Move down' },
  ],
  [
    { icon: CornerLeftDown, label: 'Clip to layer below' },
    { icon: ArrowDownToLine, label: 'Merge down', shortcut: '⌘E' },
    { icon: ArrowDownToLine, label: 'Join marks to layer below' },
  ],
  [{ icon: FlipVertical2, label: 'Flip across' }, { icon: FlipHorizontal2, label: 'Flip down' }],
  [{ icon: Eraser, label: 'Clear' }, { icon: Trash2, label: 'Delete' }],
] as const satisfies readonly (readonly MenuEntry[])[];

export type LayerAction = (typeof layerMenu)[number][number]['label'];
type Edit = (draft: DrawingDocument, index: number) => number;
const flip = (axis: { sx: number } | { sy: number }): Edit => (draft, index) => {
  const layer = draft.frames[0].layers[index];
  transform(layer, layer.marks.map((_, mark) => mark), {
    ...axis, origin: { x: draft.width / 2, y: draft.height / 2 },
  });
  return index;
};

/** Each edit returns the layer to select next. The engine refuses changes a locked layer cannot take. */
const layerEdits: Record<LayerAction, Edit> = {
  Duplicate: (draft, index) => { duplicateLayer(draft.frames[0], index).name += ' copy'; return index + 1; },
  'Move up': (draft, index) => { moveLayer(draft.frames[0], index, index + 1); return index + 1; },
  'Move down': (draft, index) => { moveLayer(draft.frames[0], index, index - 1); return index - 1; },
  'Clip to layer below': (draft, index) => {
    const layer = draft.frames[0].layers[index];
    layer.clip = !layer.clip;
    return index;
  },
  'Merge down': (draft,index) => { mergeDown(draft,index); return index - 1; },
  'Join marks to layer below': (draft, index) => {
    const { layers } = draft.frames[0];
    if (layers[index - 1].locked) throw new Error('Locked');
    layers[index - 1].marks.push(...layers[index].marks);
    deleteLayer(draft.frames[0], index);
    return index - 1;
  },
  'Flip across': flip({ sx: -1 }),
  'Flip down': flip({ sy: -1 }),
  Clear: (draft, index) => { draft.frames[0].layers[index].marks = []; return index; },
  Delete: (draft, index) => { deleteLayer(draft.frames[0], index); return Math.max(0, index - 1); },
};

// Layer operations work on one frame. Keep the references into the editable
// draft, including when a flipbook is displaying a frame other than the first.
export const editLayer = (draft:DrawingDocument, {frame,index}:{frame:number;index:number}, action:LayerAction) => {
  const target=draft.frames[frame];
  const layer=target.layers[index];
  if (layer.locked && action!=='Clip to layer below') throw new Error('Locked');
  return layerEdits[action]({...draft,frames:[target]},index);
};
