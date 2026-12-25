// @vitest-environment jsdom
import { act, createElement, createRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { createDocument } from '@dopamindlabs/writer-paper/core';
import { Paper, PaperToolbar } from '@dopamindlabs/writer-paper/react';
import { frame, initial, mark, setupSurface } from '../browser/surface.fixture';

const draw = setupSurface();
afterEach(cleanup);
const button = (name: string) => screen.getByRole('button', { name });
const press = (name: string) => fireEvent.click(button(name));

it('controls drawing, selection and navigation with the optional toolbar', () => {
  const ref = createRef<PaperController>();
  const onChange = vi.fn();
  const onViewport = vi.fn();
  const props = {
    label: 'Sketch',
    ref,
    onChange,
    onViewport,
    initialDocument: { ...createDocument(), strokes: [mark] },
    initialViewport: initial,
  };
  const toolbar = createElement(PaperToolbar, { labels: { pencil: 'Graphite' } });
  const result = render(createElement(Paper, props, toolbar));
  const api = ref.current;
  if (!api) throw new Error('Missing Paper controller');
  press('Graphite');
  expect(api.getState().tool).toBe('pencil');
  for (const [label, value] of [
    ['Colour', '#445566'],
    ['Width', '4'],
    ['Opacity', '0.5'],
  ]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  expect(api.getBrush('pencil')).toEqual({ color: '#445566', width: 4, opacity: 0.5 });
  press('Hand');
  expect(screen.queryByLabelText('Colour')).toBeNull();
  press('Finger drawing');
  expect(api.getState().fingerDrawing).toBe(true);
  press('Ruled');
  press('Undo');
  expect(api.getDocument().guide).toBe('off');
  press('Redo');
  expect(api.getDocument().guide).toBe('ruled');
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ origin: 'redo' }));
  press('Zoom in');
  expect(api.getViewport().zoom).toBe(1.25);
  press('Zoom out');
  press('Pan left');
  expect(onViewport).toHaveBeenLastCalledWith({ ...initial, x: -40 });
  press('Fit ink');
  press('100%');
  expect(api.getViewport()).toEqual({ x: 15, y: 0, zoom: 1 });
  act(() => api.select(['a']));
  press('Move selection down');
  expect(api.getDocument().strokes[0].points[0].y).toBe(8);
  press('Delete selection');
  expect(api.getDocument().strokes).toEqual([]);
  result.rerender(
    createElement(
      Paper,
      { ...props, label: 'Notes', readOnly: true, theme: 'dark', fingerDrawing: false },
      toolbar,
    ),
  );
  expect(screen.getByRole('region', { name: 'Notes' })).toBeDefined();
  expect(screen.queryByRole('button', { name: 'Pen' })).toBeNull();
  expect(api.getState()).toMatchObject({ readOnly: true, fingerDrawing: false, theme: 'dark' });
  result.unmount();
  expect(ref.current).toBeNull();
  expect(() => api.getState()).toThrow(/destroyed/);
});

it('forwards errors to the latest handler and cleans up callback refs', () => {
  const release = vi.fn();
  const first = vi.fn(() => release);
  const second = vi.fn();
  const onError = vi.fn();
  const result = render(createElement(Paper, { label: 'Sketch', ref: first }));
  result.rerender(createElement(Paper, { label: 'Sketch', ref: second, onError }));
  expect(release).toHaveBeenCalledOnce();
  draw.resetTransform.mockImplementationOnce(() => {
    throw new Error('lost context');
  });
  frame();
  expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: 'RENDER_FAILED' }));
  result.unmount();
  expect(second).toHaveBeenLastCalledWith(null);
});
