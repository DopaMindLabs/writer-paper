import { describe, it, expect } from 'vitest';
import {
  createDrawing,
  parseDrawing,
  serializeDrawing,
  brush,
  drawStroke,
  transform,
  select,
  duplicateFrame,
  frameAt,
  makeLayer,
  makeShape,
  symmetries,
  project,
  harmony,
  paletteFromPixels,
  newCanvas,
  makeTemplate,
  scanSketch,
  type DrawingDocument,
} from '@dopamindlabs/writer-paper/drawing';
import { parseDocument } from '@dopamindlabs/writer-paper/core';

const points = [
  { x: 2, y: 2 },
  { x: 12, y: 12 },
];
const path = drawStroke(points, brush('graphite'));
const sample = (): DrawingDocument => newCanvas({ width: 64, height: 64 });
describe('Paper drawing API', () => {
  it('edits a layered drawing as one gesture and reopens it independently of the notebook format', () => {
    const editor = createDrawing(sample());
    const events: string[] = [];
    const off = editor.subscribe((e) => events.push(e.origin));
    editor.edit((d) => {
      d.paper.style = 'dots';
      d.frames[0].layers.push(makeLayer('Lines', [path]));
    });
    const result = editor.getDocument();
    expect(Object.isFrozen(result.frames[0].layers)).toBe(true);
    expect(parseDrawing(serializeDrawing(result))).toEqual(result);
    expect(() => parseDocument(serializeDrawing(result))).toThrow();
    expect(editor.undo()).toBe(true);
    expect(editor.getDocument().paper.style).toBe('blank');
    expect(editor.redo()).toBe(true);
    expect(events).toEqual(['edit', 'undo', 'redo']);
    off();
    editor.setReadOnly(true);
    expect(() =>
      editor.edit((d) => {
        d.paper.style = 'grid';
      }),
    ).toThrow();
    editor.applyExternal(sample());
    expect(editor.canUndo).toBe(false);
    expect(events).toHaveLength(3);
  });
  it('rejects invalid dimensions, unexpected payloads and partial changes', () => {
    const e = createDrawing(sample());
    expect(() =>
      e.edit((d) => {
        d.width = -1;
      }),
    ).toThrow();
    expect(e.getDocument().width).toBe(64);
    expect(() => parseDrawing('{"version":2}')).toThrow();
    expect(() => parseDrawing(JSON.stringify({ ...sample(), script: 'bad' }))).toThrow();
    expect(() =>
      e.edit((d) => {
        d.frames = [];
      }),
    ).toThrow();
  });
  it('selects and transforms objects, creates templates and plays duplicated frames', () => {
    const d = sample();
    const layer = d.frames[0].layers[0];
    layer.marks.push(path, makeShape('rectangle', points, { fill: '#123456' }));
    const selection = select(layer, { colour: '#123456' });
    expect(selection).toEqual([1]);
    transform(layer, selection, { dx: 8, dy: 3 });
    expect(layer.marks[1].matrix?.slice(-2)).toEqual([8, 3]);
    duplicateFrame(d, 0);
    expect(frameAt(d, 100)).toBe(1);
    expect(frameAt(d, 200)).toBe(0);
    expect(makeTemplate('storyboard', d).marks.length).toBeGreaterThan(1);
  });
  it('handles precision drawing, pressure, symmetry, harmonies and scanning', () => {
    expect(
      project(
        { x: 4, y: 3 },
        {
          kind: 'line',
          points: [
            { x: 0, y: 0 },
            { x: 10, y: 0 },
          ],
        },
      ),
    ).toEqual({ x: 4, y: 0 });
    expect(symmetries(points, { mode: 'radial', centre: points[0], sectors: 6 })).toHaveLength(6);
    expect(harmony('#ff0000', 'opposite')).toEqual(['#ff0000', '#00ffff']);
    const red = new Uint8ClampedArray([
      255, 0, 0, 255, 255, 0, 0, 255, 255, 0, 0, 255, 255, 0, 0, 255,
    ]);
    expect(paletteFromPixels(red)).toEqual(['#ff0000']);
    const scan = scanSketch(
      { data: red, width: 2, height: 2 },
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
      ],
      { monochrome: true },
    );
    expect(scan.data[0]).toBe(scan.data[1]);
  });
});
