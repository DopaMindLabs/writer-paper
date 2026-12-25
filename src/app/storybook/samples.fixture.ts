import {
  brush, drawStroke, makeLayer, makeShape, newCanvas, symmetries, type DrawingDocument, type Mark,
} from '@dopamindlabs/writer-paper/drawing';

export { cell } from './study.fixture';

const size = { width: 1040, height: 700 };
const ink = '#161616';

export const hills = (): DrawingDocument => {
  const doc = newCanvas({ ...size, background: '#eef0ec' });
  doc.frames[0].layers = [
    makeLayer('Sun', [makeShape('ellipse', [{ x: 700, y: 120 }, { x: 800, y: 220 }], { colour: '#d3a24e', fill: '#d3a24e' })]),
    ...['#a9b6c6', '#7f93ab', '#5b7088', '#3f5364', '#27363f'].map((colour, i) => makeLayer(`Ridge ${i + 1}`, [
      makeShape('polygon', [
        { x: 0, y: 700 },
        ...Array.from({ length: 80 }, (_, x) => ({
          x: (x / 79) * 1040, y: 330 + i * 72 + 26 * Math.sin(x / (6 + i) + i * 2) + 9 * Math.sin(x / 2.6 + i),
        })),
        { x: 1040, y: 700 },
      ], { colour, fill: colour }),
    ])),
  ];
  return doc;
};

export const rosette = (): DrawingDocument => {
  const doc = newCanvas(size);
  const centre = { x: 520, y: 350 };
  const petals = [[60, 150, 26, '#161616'], [150, 235, 40, '#855074'], [235, 300, 22, '#a85c44']] as const;
  doc.frames[0].layers[0].marks = petals.flatMap(([from, to, bulge, colour]) => symmetries(
    Array.from({ length: 41 }, (_, i) => {
      const t = (i / 40) * 2 * Math.PI;
      return { x: 520 + (from + to) / 2 - ((to - from) / 2) * Math.cos(t), y: 350 + bulge * Math.sin(t) };
    }), { mode: 'radial', centre, sectors: 12 },
  ).map((points) => drawStroke(points, brush('pen', { colour, width: 3 }))));
  return doc;
};

const wing = (lift: number): Mark[] => [
  makeShape('polygon', [[470, 370], [420, 370 - lift * 210], [590, 350]].map(([x, y]) => ({ x, y })), { fill: ink }),
  makeShape('polygon', [[330, 420], [430, 372], [600, 340], [660, 330], [720, 346], [655, 362], [560, 400], [430, 410]]
    .map(([x, y]) => ({ x, y })), { fill: ink }),
];
/** Eight pages of a wing beat. */
export const bird = (): DrawingDocument => {
  const doc = newCanvas({ ...size, fps: 8 });
  doc.frames = Array.from({ length: 8 }, (_, i) => ({
    layers: [makeLayer('Bird', wing(Math.cos((i / 8) * 2 * Math.PI)))],
  }));
  return doc;
};
