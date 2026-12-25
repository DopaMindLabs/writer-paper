// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { createDocument } from '@dopamindlabs/writer-paper/core';
import { frame, initial, mark, mount, setupSurface } from './surface.fixture';

const draw = setupSurface();
const pen = { pointerType: 'pen', pressure: Math.fround(0.6) };
const touch = (pointerId: number) => ({ pointerType: 'touch', pointerId });
const drawing = { ...createDocument(), strokes: [mark] };

it('previews pressure samples, coalesces motion, and saves once on lift', () => {
  const { api, root, pointer } = mount();
  const change = vi.fn();
  api.on('change', change);
  expect(pointer('down', 0, 0, { button: 2 })).toBe(false);
  expect(pointer('down', 0, 0, pen)).toBe(true);
  frame();
  expect(draw.fill).toHaveBeenCalledOnce();
  const move = new PointerEvent('pointermove', {
    pointerId: 1,
    clientX: 230,
    clientY: 155,
    ...pen,
  });
  Object.assign(move, {
    getCoalescedEvents: () => [
      new PointerEvent('pointermove', {
        pointerId: 1,
        clientX: 212,
        clientY: 150,
        ...pen,
      }),
    ],
  });
  root.dispatchEvent(move);
  frame();
  expect(api.getDocument().strokes).toHaveLength(0);
  pointer('up', 30, 5, pen);
  expect(api.getDocument().strokes[0].points).toEqual([
    { x: 0, y: 0, pressure: pen.pressure },
    { x: 12, y: 0, pressure: pen.pressure },
    { x: 30, y: 5, pressure: pen.pressure },
  ]);
  expect(change).toHaveBeenCalledOnce();
});

it('lassos, moves and erases a whole stroke even when the eraser crosses it between samples', () => {
  const { api, pointer } = mount({ initialDocument: drawing, initialViewport: initial });
  api.setTool('lasso');
  pointer('down', -10, -10);
  pointer('move', 40, -10);
  pointer('move', 40, 10);
  frame();
  expect(draw.closePath).toHaveBeenCalled();
  pointer('up', -10, 10);
  expect(api.getState().selection).toEqual(['a']);
  pointer('down', 10, 0);
  pointer('move', 20, 20);
  frame();
  expect(draw.strokeRect).toHaveBeenCalledTimes(5);
  pointer('up', 20, 20);
  expect(api.getDocument().strokes[0].points[0]).toEqual({ x: 10, y: 20 });
  api.setTool('eraser');
  pointer('down', 25, -10);
  pointer('move', 25, 50);
  frame();
  pointer('up', 25, 50);
  expect(api.getDocument()).toEqual(createDocument());
  expect(api.undo()).toBe(true);
  expect(api.getDocument().strokes[0].points[0].x).toBe(10);
});

it('cancels a conflicting drag or pen eraser when another writer edits the selection', () => {
  const { api, pointer, capture } = mount({ initialDocument: drawing, initialViewport: initial });
  api.setTool('lasso');
  pointer('down', 8, 0);
  pointer('up', 8, 0);
  expect(api.getState().selection).toEqual(['a']);
  pointer('down', 8, 0);
  pointer('move', 20, 10);
  const remote = { ...mark, order: 4 };
  api.applyExternal({ put: [remote], remove: [] });
  expect(capture.size).toBe(0);
  pointer('up', 25, 10);
  expect(api.getDocument().strokes).toEqual([remote]);
  pointer('down', 8, 0, { ...pen, button: 5 });
  api.applyExternal({ put: [mark], remove: [] });
  pointer('up', 8, 0, pen);
  expect(api.getDocument()).toEqual(drawing);
  expect(api.getState().canUndo).toBe(false);
});

it('keeps palm touches out of pen strokes and permits deliberate two-handed panning', () => {
  const { api, pointer } = mount();
  pointer('down', 0, 0, pen);
  expect(pointer('down', 5, 5, touch(2))).toBe(false);
  api.setPalmRejection(false);
  api.setPalmRejection(false);
  pointer('down', 0, 0, pen);
  expect(pointer('down', 5, 5, touch(2))).toBe(true);
  pointer('move', 15, 25, touch(2));
  pointer('up', 15, 25, touch(2));
  pointer('up', 30, 20, pen);
  expect(api.getViewport()).toEqual({ x: -10, y: -20, zoom: 1 });
  expect(api.getDocument().strokes[0].points[1]).toMatchObject({ x: 20, y: 0 });
});

it('separates pinch zoom from two-finger undo and three-finger redo', () => {
  const { api, pointer } = mount({ fingerDrawing: true });
  pointer('down', 0, 0, touch(1));
  pointer('up', 0, 0, touch(1));
  for (const count of [2, 3]) {
    for (let id = 1; id <= count; id++) pointer('down', 10 * id, 0, touch(id));
    for (let id = 1; id <= count; id++) pointer('up', 10 * id, 0, touch(id));
    expect(api.getDocument().strokes).toHaveLength(count - 2);
    expect(api.getViewport()).toEqual(initial);
  }
  pointer('down', -20, 0, touch(1));
  pointer('down', 20, 0, touch(2));
  pointer('move', 60, 0, touch(2));
  pointer('up', 60, 0, touch(2));
  pointer('up', -20, 0, touch(1));
  expect(api.getViewport()).toEqual({ x: -10, y: 0, zoom: 2 });
  expect(api.getDocument().strokes).toHaveLength(1);
});

it('pans by mouse, finger and wheel in page, pixel and line units', () => {
  const { api, pointer, wheel, key } = mount();
  key(' ');
  pointer('down', 0, 0);
  wheel({ deltaY: 5 });
  pointer('up', 20, 40);
  key(' ', {}, 'keyup');
  key(' ');
  document.activeElement?.dispatchEvent(new Event('blur'));
  pointer('down', 0, 0, touch(1));
  pointer('up', 10, 10, touch(1));
  pointer('down', 0, 0, { button: 1 });
  pointer('up', -30, -50);
  expect(api.getViewport()).toEqual(initial);
  wheel({ deltaX: 4, deltaY: -10 });
  wheel({ deltaMode: 1, deltaY: 1 });
  wheel({ deltaMode: 2, deltaY: 1 });
  expect(api.getViewport()).toEqual({ x: 4, y: 306, zoom: 1 });
  wheel({ ctrlKey: true, deltaY: -100 });
  expect(api.getViewport().zoom).toBeCloseTo(Math.exp(0.7));
  expect(api.getDocument().strokes).toEqual([]);
});

it('distinguishes selection movement, deletion and undo from viewport navigation', () => {
  const { api, key } = mount({ initialDocument: drawing, initialViewport: initial });
  expect(key('a')).toBe(false);
  expect(key('s', { ctrlKey: true })).toBe(false);
  api.select(['a']);
  key('ArrowRight');
  key('ArrowUp', { shiftKey: true });
  expect(api.getDocument().strokes[0].points[0]).toEqual({ x: 1, y: -10 });
  key('Delete');
  expect(api.getDocument().strokes).toHaveLength(0);
  key('z', { metaKey: true });
  expect(api.getDocument().strokes).toHaveLength(1);
  key('Z', { ctrlKey: true, shiftKey: true });
  expect(api.getDocument().strokes).toHaveLength(0);
  api.undo();
  api.select(['a']);
  key('Escape');
  expect(api.getState().selection).toHaveLength(0);
  key('ArrowLeft');
  key('+');
  expect(api.getViewport()).toEqual({ x: -40, y: 0, zoom: 1.25 });
  key('-');
  expect(api.getViewport().zoom).toBe(1);
  key('0');
  expect(api.getViewport()).toEqual({ x: 16, y: -10, zoom: 2 });
  api.setReadOnly(true);
  expect(key('Backspace')).toBe(false);
});

it('discards incomplete gestures on escape, pointer loss, focus loss and explicit cancellation', () => {
  const { api, root, pointer, capture, key } = mount();
  for (const cancel of [
    () => key('Escape'),
    () => pointer('cancel', 0, 0),
    () => api.cancelGesture(),
    () => window.dispatchEvent(new Event('blur')),
    () => root.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 1 })),
  ]) {
    pointer('down', 0, 0);
    expect(key('+')).toBe(false);
    cancel();
    expect(capture.size).toBe(0);
    expect(pointer('move', 1, 1)).toBe(false);
    pointer('up', 1, 1);
  }
  expect(api.getDocument()).toEqual(createDocument());
});

it('reports failed pointer capture and rendering without committing partial ink', () => {
  const { api, root, pointer } = mount();
  const onError = vi.fn();
  api.on('error', onError);
  vi.spyOn(root, 'setPointerCapture').mockImplementationOnce(() => {
    throw new Error('lost');
  });
  pointer('down', 0, 0);
  expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: 'INPUT_FAILED' }));
  draw.resetTransform.mockImplementationOnce(() => {
    throw new Error('context lost');
  });
  frame();
  expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: 'RENDER_FAILED' }));
  expect(api.getDocument()).toEqual(createDocument());
});
