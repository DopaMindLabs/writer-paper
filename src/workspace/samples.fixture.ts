import {
  brush, drawStroke, makeLayer, makeShape, makeText, newCanvas, symmetries, type Coord, type DrawingDocument, type Mark,
} from '@dopamindlabs/writer-paper/drawing';

// Drawn in code with the engine's own marks. No picture files are needed.
const source = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const size = { width: 1040, height: 700 };
const ink = '#161616';

const line = (points: Coord[], width: number, colour = ink): Mark => drawStroke(
  points.map((point, i) => ({ ...point, pressure: 1 - 0.6 * (i / Math.max(1, points.length - 1)) })),
  brush('pen', { colour, width }),
);

const wash = (centre: Coord, radius: Coord, colour: string): Mark[] => {
  const random = source(Math.round(centre.x + centre.y));
  return Array.from({ length: 9 }, () => {
    const wobble = Array.from({ length: 14 }, () => 0.8 + random() * 0.35);
    const points = Array.from({ length: 84 }, (_, i) => {
      const t = (i / 84) * 14;
      const near = wobble[Math.floor(t)];
      const far = wobble[(Math.floor(t) + 1) % 14];
      const k = near + (far - near) * (0.5 - 0.5 * Math.cos((t % 1) * Math.PI));
      const angle = (i / 84) * 2 * Math.PI;
      return { x: centre.x + radius.x * k * Math.cos(angle), y: centre.y + radius.y * k * Math.sin(angle) };
    });
    return makeShape('polygon', points, { colour, fill: colour, width: 0.01, opacity: 0.1 });
  });
};

const branches = (start: Coord, [angle, length]: [number, number], seed: number): Mark[] => {
  const random = source(seed);
  const marks: Mark[] = [];
  const grow = (from: Coord, options: { angle: number; length: number; width: number; depth: number }) => {
    let { angle: heading } = options;
    let at = from;
    const points = [at];
    for (let i = 0; i < 9; i++) {
      heading += (random() - 0.5) * 0.28;
      at = { x: at.x + (Math.cos(heading) * options.length) / 9, y: at.y + (Math.sin(heading) * options.length) / 9 };
      points.push(at);
    }
    marks.push(line(points, options.width));
    if (options.depth === 0) return;
    for (const side of [-1, 1]) grow(at, {
      angle: heading + side * (0.25 + random() * 0.35), length: options.length * (0.62 + random() * 0.16),
      width: options.width * 0.62, depth: options.depth - 1,
    });
  };
  grow(start, { angle, length, width: length / 14, depth: 4 });
  return marks;
};

export const cell = (): DrawingDocument => {
  const doc = newCanvas(size);
  const tint = makeLayer('Tint', wash({ x: 520, y: 430 }, { x: 80, y: 74 }, '#a85c44'));
  const guide = brush('graphite', { colour: '#8a8a8a', width: 1.5 });
  const ring = (y: number, rx: number, ry: number) => drawStroke(Array.from({ length: 90 }, (_, i) => (
    { x: 520 + rx * Math.cos((i / 89) * 2 * Math.PI), y: y + ry * Math.sin((i / 89) * 2 * Math.PI) }
  )), guide);
  const soma = [[520, 330], [540, 410], [568, 452], [520, 470], [472, 452], [500, 410]].map(([x, y]) => ({ x, y }));
  doc.frames[0].layers = [
    { ...makeLayer('Pencil guides', [ring(190, 260, 120), ring(500, 290, 120)]), locked: true },
    { ...makeLayer('Wash', [
      ...wash({ x: 530, y: 190 }, { x: 270, y: 130 }, '#566a8c'),
      ...wash({ x: 520, y: 500 }, { x: 310, y: 120 }, '#a85c44'),
      ...wash({ x: 270, y: 310 }, { x: 80, y: 60 }, '#5f7347'),
    ]), group: 'Cell', opacity: 0.8, blend: 'multiply' },
    { ...tint, group: 'Cell', clip: true },
    { ...makeLayer('Ink', [
      ...branches({ x: 520, y: 350 }, [-Math.PI / 2, 110], 11),
      ...branches({ x: 480, y: 445 }, [Math.PI * 0.9, 100], 23),
      ...branches({ x: 560, y: 445 }, [Math.PI * 0.08, 100], 37),
      ...branches({ x: 495, y: 460 }, [Math.PI * 0.68, 78], 41),
      line([{ x: 520, y: 460 }, { x: 522, y: 560 }, { x: 516, y: 680 }], 7),
      makeShape('polygon', soma, { fill: ink }),
      makeShape('ellipse', [{ x: 508, y: 424 }, { x: 532, y: 446 }], { colour: '#a85c44', fill: '#a85c44' }),
    ]), group: 'Cell' },
    makeLayer('Labels', ([['apical tuft', 690, 90], ['soma', 590, 380], ['basal dendrites', 760, 590], ['axon', 545, 640]] as const)
      .map(([body, x, y]) => makeText(body, { x, y }, { font: 'Caveat', size: 32 }))),
  ];
  return doc;
};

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
