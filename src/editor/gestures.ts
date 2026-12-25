import {
  addMarks, annotate, brush, cropToSelection, editSelection, eraseStrokes, makeFill, makeShape, makeText,
  mapPoint, outline, paint, select, shapeMarks, transform, type BrushPreset, type Coord, type DrawingDocument,
  type Layer, type Mark, type Paper, type Sample, type Symmetry, type Ruler,
} from '@dopamindlabs/writer-paper/drawing';
import { modes, type ToolId, type OptionSet } from './tools';
import { hasOption } from '@/shared/utils/options';

type StrokeSettings = {mode:'freehand'|'steady'|'tidy'; steadiness:number; snapAngles:boolean};

export interface Settings {
  ink: BrushPreset;
  eraser: BrushPreset;
  tool: ToolId;
  stroke: StrokeSettings;
  mode: Record<OptionSet, string[]>;
  text: string;
  font: string;
  size: number;
  secondary: string;
  symmetry?: Symmetry;
  ruler?: Ruler & {name:string};
}

export const defaults = (): Settings => ({
  ink:brush('fountain'), eraser:brush('hardEraser'), tool:'brush',
  stroke:{mode:'freehand', steadiness:40, snapAngles:false},
  mode:{eraser:['Hard edge'], shapes:['Line'], select:['Draw around'], transform:[], fill:['Flat colour'],
    text:[], annotate:['Arrow']},
  text:'', font:'Geist', size:32, secondary:'#ffffff',
});

export const changeOption = (settings: Settings, set: OptionSet, name: string) => {
  const values = settings.mode[set];
  const choices:string[] = modes[set];
  const exclusive = choices.includes(name) && set !== 'text';
  const toggles = values.filter(item => !choices.includes(item));
  if (set === 'select' && !exclusive) {
    return {...settings.mode,select:values.includes(name) ? [values[0]] : [values[0],name]};
  }
  const next = exclusive ? [name,...toggles] : values.includes(name)
    ? values.filter(item => item !== name) : [...values, name];
  return {...settings.mode, [set]:next};
};

export type Stroke = { points: Sample[]; seed: number };
const coordinate = ({x,y}: Coord) => ({x,y});
const ends = (points: Sample[]): [Coord, Coord] => {
  return [coordinate(points[0]), coordinate(points[points.length-1])];
};
const shapes = {Rectangle:'rectangle', Ellipse:'ellipse', Arrow:'arrow', Line:'line'} as const;
const annotations = {Label:'label', Number:'number', Arrow:'arrow', Box:'box', Highlight:'highlight', 'Scale bar':'scale'} as const;

const drawingOption = <Options extends object>(options: Options, name: string) => {
  if (!hasOption(options, name)) throw new Error('Unknown drawing option');
  return options[name];
};

export const draw = (layer: Layer, stroke: Stroke, options: { settings: Settings; paper: Paper }) => {
  const {settings:s} = options;
  const {points, seed} = stroke;
  const {colour} = s.ink;
  const [a,b] = ends(points);
  if (s.tool === 'eraser') {
    if (s.mode.eraser[0] === 'Whole strokes') return eraseStrokes(layer,points,s.eraser.width/2);
    return paint(layer,points,{brush:{...s.eraser, hardness:s.mode.eraser[0] === 'Soft edge' ? 0 : 1},seed});
  }
  if (s.tool === 'shapes') return shape(layer,[a,b],s);
  if (s.tool === 'fill') return fill(layer,[a,b],s);
  if (s.tool === 'text') {
    if (s.text.trim()) addMarks(layer,[makeText(s.text,a,{font:s.font,size:s.size,colour,
      bold:s.mode.text.includes('Bold'), italic:s.mode.text.includes('Italic'), underline:s.mode.text.includes('Underline')})]);
    return;
  }
  if (s.tool === 'annotate' && s.mode.annotate[0] !== 'Draw around') {
    const kind = drawingOption(annotations, s.mode.annotate[0]);
    return addMarks(layer,annotate(kind,[a,b],s.text || String(layer.marks.length+1)));
  }
  freehand(layer, stroke, options);
};

const freehand = (layer: Layer, {points,seed}: Stroke, {settings:s,paper}: {settings:Settings; paper:Paper}) => {
  const steadiness = s.stroke.mode === 'steady' ? s.stroke.steadiness/100 : 0;
  paint(layer,points,{brush:{...s.ink,steadiness},paper,seed,ruler:s.ruler,symmetry:s.symmetry,
    tidy:s.stroke.mode === 'tidy',snapAngle:s.stroke.snapAngles ? 15 : undefined});
};

const fill = (layer: Layer, points: [Coord,Coord], s: Settings) => {
  const kind = s.mode.fill[0] === 'Round gradient' ? 'radial' : 'linear';
  addMarks(layer,[makeFill(points[0], s.mode.fill[0] === 'Flat colour' ? s.ink.colour :
    {kind, points, colours:[s.ink.colour,s.secondary]}, {allLayers:s.mode.fill.includes('Look at all layers')})]);
};

export const selection = (layer:Layer, points: Sample[], {settings, ids}: {settings:Settings; ids:number[]}) => {
  const [kind,action] = settings.mode.select;
  const query = {existing:ids,mode:action === 'Take from selection' ? 'subtract' as const : 'add' as const};
  if (kind === 'Similar colour') return select(layer,{...query,colour:settings.ink.colour, tolerance:0.05});
  const lasso = kind === 'Draw around' ? points : outline(makeShape(kind === 'Ellipse' ? 'ellipse' : 'rectangle',ends(points)));
  return select(layer,{...query,lasso});
};

export const box = (marks:Mark[]) => {
  const points = marks.flatMap(mark => outline(mark).map(p => mapPoint(p,mark.matrix)));
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const x = xs.reduce((a,b) => Math.min(a,b)), y = ys.reduce((a,b) => Math.min(a,b));
  const w = xs.reduce((a,b) => Math.max(a,b))-x, h = ys.reduce((a,b) => Math.max(a,b))-y;
  return {x,y,w,h,origin:{x:x+w/2,y:y+h/2}};
};

export const revise = (doc:DrawingDocument, layer:Layer, {ids,action}: {ids:number[]; action:string}) => {
  const {origin} = box(ids.map(i => layer.marks[i]));
  switch (action) {
    case 'Duplicate': return editSelection(layer,ids,'duplicate');
    case 'Cut': return editSelection(layer,ids,'cut');
    case 'Delete': editSelection(layer,ids,'delete'); return;
    case 'Crop canvas to this': return cropToSelection(doc,layer,ids);
    case 'Flip across': return transform(layer,ids,{origin,sx:-1});
    case 'Flip down': return transform(layer,ids,{origin,sy:-1});
    case 'Resize': return transform(layer,ids,{origin,sx:1.25,sy:1.25});
  }
};

const shape = (layer:Layer,[a,b]:[Coord,Coord],s:Settings) => {
  const {width,colour,opacity} = s.ink;
  const flags = s.mode.shapes;
  const shape = makeShape(drawingOption(shapes, flags[0]), [a,b], {
    width, colour, opacity, fill:flags.includes('Fill inside') ? colour : undefined,
  });
  return addMarks(layer, shapeMarks(shape, {
    square:flags.includes('Keep square'), brush:flags.includes('Draw with current brush') ? s.ink : undefined,
  }));
};
