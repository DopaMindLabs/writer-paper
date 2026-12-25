import { duplicateFrame, makeLayer, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { mergeDown } from '@dopamindlabs/writer-paper/drawing/export';
import { expect, it, vi } from 'vitest';
import { editLayer } from './layerEdits';

vi.mock('@dopamindlabs/writer-paper/drawing/export', () => ({ mergeDown: vi.fn() }));

it('sends the original draft and selected frame to the merge operation', () => {
  const drawing = newCanvas();
  duplicateFrame(drawing, 0);
  drawing.frames[1].layers.push(makeLayer('Wash'));
  expect(editLayer(drawing, {frame:1, index:1}, 'Merge down')).toBe(0);
  expect(mergeDown).toHaveBeenCalledWith(drawing, 1, {frame:1});
});

it('duplicates and joins layers only in the selected frame', () => {
  const drawing = newCanvas();
  duplicateFrame(drawing, 0);
  const first = structuredClone(drawing.frames[0]);
  expect(editLayer(drawing, {frame:1, index:0}, 'Duplicate')).toBe(1);
  expect(drawing.frames[1].layers[1].name).toBe('Ink copy');
  expect(editLayer(drawing, {frame:1, index:1}, 'Join marks to layer below')).toBe(0);
  expect(drawing.frames[1].layers).toHaveLength(1);
  expect(drawing.frames[0]).toEqual(first);
});

it('refuses a join with a missing or locked lower layer', () => {
  const drawing = newCanvas();
  expect(() => editLayer(drawing, {frame:0, index:0}, 'Join marks to layer below')).toThrow('No layer below');
  drawing.frames[0].layers.push(makeLayer('Wash'));
  drawing.frames[0].layers[0].locked = true;
  expect(() => editLayer(drawing, {frame:0, index:1}, 'Join marks to layer below')).toThrow('Locked');
  expect(drawing.frames[0].layers).toHaveLength(2);
});

it.each([{frame:1, index:0}, {frame:0, index:1}])('requires an existing layer at %j', position => {
  const drawing = newCanvas();
  expect(() => editLayer(drawing, position, 'Clear')).toThrow('Unknown layer');
});
