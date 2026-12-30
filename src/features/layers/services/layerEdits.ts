import {
  ArrowDown, ArrowDownToLine, ArrowUp, CaretsToAxisDashedHorizontal, CaretsToAxisDashedVertical, Copy,
  CornerLeftDown, Eraser, Trash,
} from '@dopamindlabs/writer-ui/icons';
import {
  deleteLayer, duplicateLayer, moveLayer, transform, type DrawingDocument,
} from '@dopamindlabs/writer-paper/drawing';
import { mergeDown } from '@dopamindlabs/writer-paper/drawing/export';
import type { MenuEntry } from '@/shared/components/controls/Menu';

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
  [{ icon: CaretsToAxisDashedVertical, label: 'Flip across' }, { icon: CaretsToAxisDashedHorizontal, label: 'Flip down' }],
  [{ icon: Eraser, label: 'Clear' }, { icon: Trash, label: 'Delete' }],
] as const satisfies readonly (readonly MenuEntry[])[];

export type LayerAction = (typeof layerMenu)[number][number]['label'];
type Position = { readonly frame: number; readonly index: number };
type Edit = (draft: DrawingDocument, position: Position) => number;
const flip = (axis: { sx: number } | { sy: number }): Edit => (draft, {frame, index}) => {
  const layer = draft.frames[frame].layers[index];
  transform(layer, layer.marks.map((_, mark) => mark), {
    ...axis, origin: { x: draft.width / 2, y: draft.height / 2 },
  });
  return index;
};

/** Each edit returns the layer to select next. The engine refuses changes a locked layer cannot take. */
const layerEdits: Record<LayerAction, Edit> = {
  Duplicate: (draft, {frame, index}) => { duplicateLayer(draft.frames[frame], index).name += ' copy'; return index + 1; },
  'Move up': (draft, {frame, index}) => { moveLayer(draft.frames[frame], index, index + 1); return index + 1; },
  'Move down': (draft, {frame, index}) => { moveLayer(draft.frames[frame], index, index - 1); return index - 1; },
  'Clip to layer below': (draft, {frame, index}) => {
    const layer = draft.frames[frame].layers[index];
    layer.clip = !layer.clip;
    return index;
  },
  'Merge down': (draft, {frame, index}) => { mergeDown(draft, index, {frame}); return index - 1; },
  'Join marks to layer below': (draft, {frame, index}) => {
    const { layers } = draft.frames[frame];
    const below = layers[index - 1];
    if (!below) throw new Error('No layer below');
    if (below.locked) throw new Error('Locked');
    below.marks.push(...layers[index].marks);
    deleteLayer(draft.frames[frame], index);
    return index - 1;
  },
  'Flip across': flip({ sx: -1 }),
  'Flip down': flip({ sy: -1 }),
  Clear: (draft, {frame, index}) => { draft.frames[frame].layers[index].marks = []; return index; },
  Delete: (draft, {frame, index}) => { deleteLayer(draft.frames[frame], index); return Math.max(0, index - 1); },
};

export const editLayer = (draft: DrawingDocument, position: Position, action: LayerAction) => {
  const layer = draft.frames[position.frame]?.layers[position.index];
  if (!layer) throw new Error('Unknown layer');
  if (layer.locked && action !== 'Clip to layer below') throw new Error('Locked');
  return layerEdits[action](draft, position);
};
