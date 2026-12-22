import { check } from '../core/document.js';
import type {
  Shape,
  TextMark,
  Layer,
  Coord,
  Mark,
  StrokeMark,
  BrushPreset,
  DrawingDocument,
  Sample,
} from './model.js';
import { makeLayer } from './document.js';
import { distance } from './precision.js';
import { bounds } from '../core/geometry.js';
import { drawStroke } from './brushes.js';

type Style = Partial<Pick<Shape, 'width' | 'opacity' | 'colour' | 'fill'>>;
export const makeShape = (kind: Shape['kind'], points: Coord[], style: Style = {}): Shape => ({
  kind,
  points,
  width: 2,
  colour: '#161616',
  opacity: 1,
  ...style,
});
export const makeText = (
  body: string,
  at: Coord,
  style: Partial<Omit<TextMark, 'body' | 'at' | 'kind'>> = {},
): TextMark => ({
  kind: 'text',
  body,
  at,
  font: 'sans-serif',
  size: 18,
  colour: '#161616',
  bold: false,
  italic: false,
  underline: false,
  ...style,
});
export const annotate = (
  kind: 'number' | 'scale' | 'arrow' | 'label' | 'box' | 'highlight',
  points: [Coord, Coord],
  label = '',
): Mark[] => {
  const [a] = points;
  if (kind === 'label') return [makeText(label, a)];
  if (kind === 'number')
    return [
      makeShape(
        'ellipse',
        [
          { x: a.x - 12, y: a.y - 12 },
          { x: a.x + 12, y: a.y + 12 },
        ],
        { fill: '#161616' },
      ),
      makeText(label, { x: a.x - 5, y: a.y - 8 }, { size: 16, colour: '#ffffff' }),
    ];
  if (kind === 'scale')
    return [makeShape('scale', points), makeText(label, { x: a.x, y: a.y - 24 })];
  if (kind === 'highlight')
    return [makeShape(kind, points, { colour: '#ffee00', opacity: 0.45, fill: '#ffee00' })];
  return [makeShape(kind === 'box' ? 'rectangle' : 'arrow', points)];
};
export const tidyStroke = (path: Sample[], preset: BrushPreset): StrokeMark | Shape => {
  check(path.length > 0, 'INVALID_OPTION', 'Empty stroke');
  const { minX, minY, maxX, maxY } = bounds(path, 0);
  const rx = (maxX - minX) / 2,
    ry = (maxY - minY) / 2;
  const style = { width: preset.width, colour: preset.colour, opacity: preset.opacity };
  const a = path[0],
    b = path[path.length - 1],
    len = distance(a, b);
  if (
    len > 0 &&
    path.every(
      (p) => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) < len * len * 0.04,
    )
  )
    return makeShape('line', [a, b], style);
  if (rx > 0 && ry > 0 && len < Math.max(rx, ry) * 0.6 && path.length > 5) {
    const corners = [
      { x: minX, y: minY },
      { x: maxX, y: maxY },
    ];
    const ellipse = path.every(
      (p) => Math.abs(Math.hypot((p.x - minX - rx) / rx, (p.y - minY - ry) / ry) - 1) < 0.18,
    );
    if (ellipse) return makeShape('ellipse', corners, style);
    const rectangle = path.every(
      (p) => Math.min(p.x - minX, maxX - p.x, p.y - minY, maxY - p.y) < Math.min(rx, ry) * 0.2,
    );
    if (rectangle) return makeShape('rectangle', corners, style);
  }
  return drawStroke(path, preset);
};
const panels = { fourPanels: [2, 2], wide: [1, 1], comic: [2, 3], storyboard: [3, 2] };

type Template =
  'fourPanels' | 'wide' | 'axes' | 'timeline' | 'lecture' | 'concept' | 'storyboard' | 'comic';
export const makeTemplate = (
  name: Template,
  doc: Pick<DrawingDocument, 'width' | 'height'>,
  exclude = true,
): Layer => {
  const { width: w, height: h } = doc;
  const marks: Mark[] = [];
  const add = (a: number[], b: number[], kind: Shape['kind'] = 'line') => {
    marks.push({
      ...makeShape(
        kind,
        [
          { x: a[0] * w, y: a[1] * h },
          { x: b[0] * w, y: b[1] * h },
        ],
        { colour: '#888888', width: 1 },
      ),
      exclude,
    });
  };
  if (name === 'axes' || name === 'lecture') {
    add([0.1, 0.9], [0.9, 0.9], 'arrow');
    add([0.1, 0.9], [0.1, 0.1], 'arrow');
    if (name === 'lecture')
      for (let i = 1; i < 16; i++) add([0.1, 0.1 + i * 0.05], [0.9, 0.1 + i * 0.05]);
  } else if (name === 'timeline') {
    add([0.05, 0.5], [0.95, 0.5], 'arrow');
    for (let i = 1; i <= 9; i++) add([i / 10, 0.45], [i / 10, 0.55]);
  } else if (name === 'concept') {
    for (const x of [0.2, 0.8])
      for (const y of [0.2, 0.8]) {
        add([0.5, 0.5], [x, y]);
        add([x - 0.1, y - 0.08], [x + 0.1, y + 0.08], 'ellipse');
      }
  } else {
    const [nx, ny] = panels[name];
    for (let index = 0; index < nx * ny; index++) {
      const i = index % nx,
        j = Math.floor(index / nx);
      add([(i + 0.06) / nx, (j + 0.06) / ny], [(i + 0.94) / nx, (j + 0.94) / ny], 'rectangle');
    }
  }
  return { ...makeLayer(name, marks), locked: true };
};
export const starter = (kind: 'squiggle' | 'blot' | 'circles' | 'half', size: Coord, seed = 1) => {
  const marks: Mark[] = [];
  if (kind === 'circles') {
    for (let i = 0; i < 15; i++) {
      const x = (((i % 5) + 0.1) * size.x) / 5,
        y = ((Math.floor(i / 5) + 0.1) * size.y) / 3,
        r = Math.min(size.x / 5, size.y / 3) * 0.8;
      marks.push(
        makeShape('ellipse', [
          { x, y },
          { x: x + r, y: y + r },
        ]),
      );
    }
  } else {
    const points = Array.from({ length: 81 }, (_, i) => {
      const t = (i * Math.PI) / 40,
        r = 0.25 + 0.06 * Math.sin((3 + (seed % 6)) * t);
      const x =
        kind === 'squiggle'
          ? 0.15 + (0.7 * i) / 80
          : 0.5 + r * Math.cos(kind === 'half' ? t / 2 + Math.PI / 2 : t);
      return { x: x * size.x, y: (0.5 + r * Math.sin(t * (kind === 'squiggle' ? 2 : 1))) * size.y };
    });
    marks.push(
      makeShape(
        kind === 'blot' ? 'polygon' : 'line',
        points,
        kind === 'blot' ? { fill: '#161616' } : {},
      ),
    );
  }
  return makeLayer(kind, marks);
};
