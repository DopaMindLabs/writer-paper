import type { BrushName } from '@dopamindlabs/writer-paper/drawing';

/** Names people see for the engine's presets, and the set each one sits in. */
export const brushCatalogue = [
  ['graphite', 'Graphite 2B', 'Pencils'], ['softPencil', 'Soft pencil', 'Pencils'],
  ['pen', 'Pen', 'Pens'], ['technical', 'Technical pen', 'Pens'], ['fountain', 'Fountain pen', 'Pens'], ['ballpoint', 'Ballpoint', 'Pens'],
  ['marker', 'Marker', 'Markers'], ['highlighter', 'Highlighter', 'Markers'],
  ['watercolour', 'Watercolour', 'Paint'], ['bristle', 'Bristle brush', 'Paint'],
  ['dryCanvas', 'Dry canvas', 'Texture'], ['airbrush', 'Soft airbrush', 'Airbrush'],
  ['splatter', 'Splatter', 'Splatter'], ['glow', 'Glow', 'Glow'], ['smudge', 'Smudge', 'Smudge and blend'],
] as const satisfies readonly (readonly [BrushName, string, string])[];

export type DrawingBrush = (typeof brushCatalogue)[number][0];
const recent: readonly DrawingBrush[] = [
  'graphite', 'softPencil', 'technical', 'fountain', 'ballpoint', 'marker', 'watercolour', 'bristle', 'dryCanvas',
  'airbrush', 'splatter', 'smudge',
];
export const brushSets = ['Recent', ...new Set(brushCatalogue.map(([, , set]) => set))] as const;
export type BrushSet = (typeof brushSets)[number];

export const brushLabel = (name: string) =>
  brushCatalogue.find(([id]) => id === name)?.[1] ?? name;
export const brushesIn = (set: BrushSet) => brushCatalogue.filter(([id, , group]) => (
  set === 'Recent' ? recent.includes(id) : group === set
));
