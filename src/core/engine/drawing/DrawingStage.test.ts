import { Canvas } from '@napi-rs/canvas';
import Konva from 'konva';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { makeShape, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { DrawingStage } from '@dopamindlabs/writer-paper/drawing/stage';

const square = (fill: string) =>
  makeShape(
    'rectangle',
    [
      { x: 4, y: 4 },
      { x: 20, y: 20 },
    ],
    { fill },
  );
const middle = { x: 12, y: 12 };
let layers: Canvas[];

// jsdom cannot draw, so Konva gets native canvases and jsdom must not see them.
beforeEach(() => {
  layers = [];
  vi.spyOn(Konva.Util, 'createCanvasElement').mockImplementation(
    () => Object.assign(new Canvas(1, 1), { style: {} }) as unknown as HTMLCanvasElement,
  );
  const append = Node.prototype.appendChild;
  vi.spyOn(Node.prototype, 'appendChild').mockImplementation(function (this: Node, child) {
    if (child instanceof Node) return append.call(this, child) as typeof child;
    layers.push(child);
    return child;
  });
});
afterEach(() => {
  vi.restoreAllMocks();
});
const setup = () => {
  const stage = new DrawingStage(document.createElement('div'));
  const doc = newCanvas({ width: 32, height: 32 });
  doc.frames[0].layers[0].marks = [square('#ff0000')];
  const overlayAlpha = (x: number, y: number) =>
    layers[1].getContext('2d').getImageData(x, y, 1, 1).data[3];
  return { stage, doc, overlayAlpha };
};

it('shows a drawing at the pixel size of its view and reads colours in drawing units', () => {
  const { stage, doc } = setup();
  expect(() => stage.pickColour(middle)).toThrow('Show a drawing first');
  stage.show(doc, { scale: 2, view: { x: 4, y: 0, width: 28, height: 32 } });
  expect(layers.map(({ width, height }) => [width, height])).toEqual([
    [56, 64],
    [56, 64],
  ]);
  expect(layers[0]).toHaveProperty('style.width', '100%');
  expect(stage.pickColour(middle)).toBe('#ff0000');
  expect(stage.pickColour({ x: 28, y: 28 })).toBe('#ffffff');
  stage.destroy();
});

it('shows new ink and the selection above the page until the next drawing', () => {
  const { stage, doc, overlayAlpha } = setup();
  expect(() => stage.showOverlay({})).toThrow('Show a drawing first');
  stage.show(doc);
  stage.showOverlay({ marks: [square('#0000ff'), { ...square('#00ff00'), hidden: true }] });
  expect(overlayAlpha(12, 12)).toBe(255);
  expect(stage.pickColour(middle)).toBe('#ff0000');
  stage.showOverlay({
    selection: { x: 2, y: 2, width: 20, height: 20 },
    lasso: [
      { x: 0, y: 28 },
      { x: 30, y: 28 },
    ],
  });
  expect([overlayAlpha(12, 12), overlayAlpha(3, 2), overlayAlpha(2, 28)]).toEqual([0, 255, 255]);
  expect(() => stage.showOverlay({ marks: [{ ...square('#ffffff'), width: -1 }] })).toThrow();
  stage.show(doc);
  expect(overlayAlpha(3, 2)).toBe(0);
});

it('repaints the saved drawing after an unfinished gesture or a cleared cache', () => {
  const { stage, doc } = setup();
  stage.show(doc);
  const draft = structuredClone(doc);
  draft.frames[0].layers[0].marks.push(square('#0000ff'));
  stage.show(draft, { inProgress: true });
  expect(stage.pickColour(middle)).toBe('#0000ff');
  stage.clearCache();
  stage.show(doc);
  expect(stage.pickColour(middle)).toBe('#ff0000');
});

it('releases temporary Konva shapes after zooming, previewing and closing', () => {
  const before = Object.keys(Konva.shapes).length;
  const { stage, doc } = setup();
  stage.show(doc);
  stage.show(doc, { scale: 2, inProgress: true });
  stage.show(doc, { scale: 0.5 });
  stage.destroy();
  expect(Object.keys(Konva.shapes)).toHaveLength(before);
});
