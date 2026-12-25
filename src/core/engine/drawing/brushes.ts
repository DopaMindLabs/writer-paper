import {
  brushSchema,
  type BrushPreset,
  type Sample,
  type StrokeMark,
  type Paper,
} from './model.js';
import { project, snapToPaper, symmetries, type Ruler, type Symmetry } from './precision.js';
const presets = {
  pen: {},
  graphite: { depth: 0.5, texture: 'grain', width: 2 },
  softPencil: { depth: 0.6, texture: 'grain', width: 6, hardness: 0.65 },
  technical: { width: 1 },
  fountain: { roundness: 0.35, angle: 35, width: 7 },
  ballpoint: { width: 1.5, flow: 0.6 },
  marker: { tip: 'flat', width: 14, opacity: 0.8 },
  highlighter: { tip: 'flat', colour: '#ffe948', opacity: 0.45, width: 22 },
  watercolour: { hardness: 0.12, width: 28, texture: 'grain', depth: 0.3, flow: 0.15 },
  bristle: { width: 20, tip: 'bristle', follow: true },
  dryCanvas: { width: 18, tip: 'bristle', texture: 'canvas', depth: 0.75 },
  airbrush: { width: 40, hardness: 0, flow: 0.12 },
  splatter: { tip: 'speckle', spacing: 0.7, width: 50 },
  glow: { tip: 'glow', width: 22, hardness: 0.2 },
  smudge: { tip: 'smudge', width: 18, flow: 0.4 },
  hardEraser: { tip: 'erase', width: 24 },
  softEraser: { tip: 'erase', width: 30, hardness: 0 },
} as const;
export type BrushName = keyof typeof presets;
export const brushNames = Object.keys(presets) as BrushName[];
export const brush = (name: BrushName, overrides: Partial<BrushPreset> = {}): BrushPreset =>
  brushSchema.parse({
    name,
    colour: '#161616',
    width: 3,
    opacity: 1,
    flow: 1,
    hardness: 1,
    spacing: 0.15,
    roundness: 1,
    angle: 0,
    follow: false,
    tip: 'round',
    texture: 'none',
    scale: 1,
    depth: 0,
    invert: false,
    pressure: { size: [0.5, 1, 1.5].map((v) => v / 1.5), opacity: [1, 1], flow: [1, 1] },
    tilt: false,
    twist: false,
    variation: { size: 0, angle: 0, position: 0, opacity: 0, colour: 0 },
    steadiness: 0,
    ...presets[name],
    ...overrides,
  });
export const brushFile = (preset: BrushPreset) => JSON.stringify(brushSchema.parse(preset));
export const importBrush = (json: string): BrushPreset => brushSchema.parse(JSON.parse(json));
export const drawStroke = (points: Sample[], preset: BrushPreset, seed = 1): StrokeMark => ({
  kind: 'stroke',
  points,
  brush: preset,
  seed,
});
export interface StrokeOptions {
  ruler?: Ruler;
  symmetry?: Symmetry;
  paper?: Paper;
  seed?: number;
  snapAngle?: number;
}
export const strokePaths = (
  samples: Sample[],
  preset: BrushPreset,
  options: StrokeOptions = {},
) => {
  let last = samples[0];
  const path = samples.map((p) => {
    const k = preset.steadiness * 0.94;
    const smooth = { x: p.x * (1 - k) + last.x * k, y: p.y * (1 - k) + last.y * k };
    last = smooth;
    let next = options.paper ? snapToPaper(smooth, options.paper) : smooth;
    if (options.ruler) next = project(next, options.ruler, samples[0]);
    return { ...p, ...next };
  });
  const start = path[0];
  if (options.snapAngle && path.length > 1) {
    const step = (options.snapAngle * Math.PI) / 180;
    const end = path[path.length - 1],
      dx = end.x - start.x,
      dy = end.y - start.y;
    const angle = Math.round(Math.atan2(dy, dx) / step) * step;
    path.splice(1, path.length - 1, {
      ...end,
      x: start.x + Math.cos(angle) * Math.hypot(dx, dy),
      y: start.y + Math.sin(angle) * Math.hypot(dx, dy),
    });
  }
  const paths = options.symmetry ? symmetries(path, options.symmetry) : [path];
  return paths.map((p) => drawStroke(p, preset, options.seed));
};
