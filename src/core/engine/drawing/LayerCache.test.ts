import 'konva/napi-backend';
import { beforeEach, expect, it, vi } from 'vitest';
import { makeShape, type Mark } from '@dopamindlabs/writer-paper/drawing';
import { context } from './context.fixture';
import { LayerCache } from './LayerCache.js';
import { markNode } from './markNode.js';
import { createSurface } from './surface.js';

vi.mock('./markNode.js', { spy: true });
const square = (at: number, fill = '#ff0000') =>
  makeShape(
    'rectangle',
    [
      { x: at, y: at },
      { x: at + 4, y: at + 4 },
    ],
    { fill },
  );
const view = { x: 0, y: 0, width: 32, height: 32, scale: 1 };
const backdrop = createSurface(view).getNativeCanvasElement();
const alpha = (canvas: HTMLCanvasElement, at: number) =>
  context(canvas).getImageData(at + 2, at + 2, 1, 1).data[3];
const first = square(2),
  second = square(12),
  third = square(22);

const setup = () => {
  const cache = new LayerCache();
  const show = (marks: Mark[], options: { keep?: boolean; scale?: number } = {}) => {
    const { keep = true, scale = 1 } = options;
    const frame = { ...view, scale };
    cache.begin(frame);
    const image = cache.paint(marks, { view: frame, backdrop, keep });
    if (keep) cache.trim();
    return image;
  };
  return { cache, show };
};
beforeEach(() => {
  vi.mocked(markNode).mockClear();
});

it('paints only the new mark when a layer grows', () => {
  const { show } = setup();
  show([first, second]);
  const image = show([first, second, third]);
  expect(vi.mocked(markNode).mock.calls.map(([mark]) => mark)).toEqual([first, second, third]);
  expect([2, 12, 22].map((at) => alpha(image, at))).toEqual([255, 255, 255]);
});

it('forgets marks from an unfinished gesture', () => {
  const { show } = setup();
  const saved = show([first]);
  expect(alpha(show([first, second], { keep: false }), 12)).toBe(255);
  expect(show([first])).toBe(saved);
  expect(alpha(saved, 12)).toBe(0);
});

it('paints again after an undo, a new view or a cleared cache', () => {
  const { cache, show } = setup();
  show([first, second]);
  expect(alpha(show([first]), 12)).toBe(0);
  show([first], { scale: 2 });
  cache.clear();
  show([first], { scale: 2 });
  expect(markNode).toHaveBeenCalledTimes(5);
});

it('keeps two layers apart when one starts with the marks of the other', () => {
  const { cache } = setup();
  cache.begin(view);
  const below = cache.paint([first], { view, backdrop, keep: true });
  const above = cache.paint([first, second], { view, backdrop, keep: true });
  expect(alpha(below, 12)).toBe(0);
  expect(alpha(above, 12)).toBe(255);
});

it('does not keep a fill that samples the layers below, or more pixels than a tablet allows', () => {
  const { show } = setup();
  const fill: Mark = {
    kind: 'fill',
    at: { x: 4, y: 4 },
    paint: '#0000ff',
    tolerance: 0,
    allLayers: true,
  };
  expect(show([first, fill])).not.toBe(show([first, fill]));
  const large = { ...view, width: 8000, height: 6100 };
  const cache = new LayerCache();
  cache.begin(large);
  const options = { view: large, backdrop, keep: true };
  expect(cache.paint([first], options)).not.toBe(cache.paint([first], options));
});
