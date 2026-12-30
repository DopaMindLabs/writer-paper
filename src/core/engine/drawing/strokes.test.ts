import 'konva/napi-backend';
import { expect, it } from 'vitest';
import {
  brush,
  drawStroke,
  newCanvas,
  type BrushPreset,
  type Sample,
} from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing } from '@dopamindlabs/writer-paper/drawing/export';
import { context } from './context.fixture';
import { smoothPath } from './smoothPath.js';

const even = { size: [1, 1], opacity: [1, 1], flow: [1, 1] };
const draw = (points: Sample[], preset: BrushPreset) => {
  const doc = newCanvas({ width: 100, height: 100, background: 'transparent' });
  doc.frames[0].layers[0].marks = [drawStroke(points, preset)];
  const ctx = context(renderDrawing(doc));
  return (x: number, y: number) => ctx.getImageData(x, y, 1, 1).data[3];
};
const line = [
  { x: 20, y: 50 },
  { x: 80, y: 50 },
];

it('rounds a hand-drawn curve but keeps a square corner', () => {
  const curve = [
    { x: 0, y: 0 },
    { x: 30, y: 0 },
    { x: 50, y: 15 },
  ];
  expect(smoothPath(curve)).not.toContainEqual(expect.objectContaining(curve[1]));
  const corner = [curve[0], curve[1], { x: 30, y: 30 }];
  expect(smoothPath(corner)).toEqual(corner);
});

it('widens a stroke with pressure and has no gaps between distant points', () => {
  const alpha = draw(
    [
      { x: 20, y: 50, pressure: 0 },
      { x: 80, y: 50, pressure: 1 },
    ],
    brush('pen', { width: 20 }),
  );
  for (let x = 20; x < 80; x += 7) expect(alpha(x, 50)).toBe(255);
  expect(alpha(25, 57)).toBe(0);
  expect(alpha(75, 57)).toBe(255);
});

it('does not cut holes where a stroke crosses itself', () => {
  const loop = [line[0], line[1], { x: 50, y: 20 }, { x: 50, y: 80 }];
  for (const tip of ['round', 'flat'] as const)
    expect(draw(loop, brush('pen', { width: 10, tip, pressure: even }))(50, 50)).toBe(255);
});

it('turns an oval nib, so its strokes differ by direction', () => {
  const nib = brush('pen', { width: 20, roundness: 0.2, angle: 90, pressure: even });
  expect(draw(line, nib)(50, 57)).toBe(255);
  const down = line.map(({ x, y }) => ({ x: y, y: x }));
  expect(draw(down, nib)(57, 50)).toBe(0);
});

it('fades a soft brush towards its edge and cuts grain out of a textured one', () => {
  const soft = draw(line, brush('airbrush', { pressure: even }));
  expect(soft(50, 50)).toBeGreaterThan(soft(50, 62));
  expect(soft(50, 62)).toBeGreaterThan(0);
  const grain = draw(line, brush('graphite', { width: 20, pressure: even }));
  const values = Array.from({ length: 30 }, (_, i) => grain(30 + i, 50));
  expect(new Set(values).size).toBeGreaterThan(5);
});

it('covers a stroke longer than the dab limit', () => {
  const zigzag = Array.from({ length: 2000 }, (_, i) => ({ x: i % 2 ? 90 : 10, y: i / 20 }));
  const alpha = draw(zigzag, brush('softPencil', { width: 1, texture: 'none' }));
  expect(alpha(50, 98)).toBeGreaterThan(0);
});

it('drags ink with the smudge brush', () => {
  const doc = newCanvas({ width: 100, height: 100, background: 'transparent' });
  const { marks } = doc.frames[0].layers[0];
  marks.push(drawStroke([line[0]], brush('pen', { width: 30, pressure: even })));
  marks.push(drawStroke(line, brush('smudge', { flow: 0.9 })));
  const ctx = context(renderDrawing(doc));
  expect(ctx.getImageData(42, 50, 1, 1).data[3]).toBeGreaterThan(0);
  expect(ctx.getImageData(42, 70, 1, 1).data[3]).toBe(0);
});

it('keeps the core of a curved pen stroke opaque between samples', () => {
  const loop = Array.from({ length: 81 }, (_, i) => {
    const t = i * Math.PI / 40;
    return { x: 60 + 44 * Math.cos(t), y: 47 + 32 * Math.sin(t) + 7 * Math.sin(3*t) };
  });
  const alpha = draw(loop, brush('pen', { width: 9 }));
  for (let y = 43; y <= 51; y++)
    for (let x = 15; x <= 17; x++) expect(alpha(x, y)).toBe(255);
});
