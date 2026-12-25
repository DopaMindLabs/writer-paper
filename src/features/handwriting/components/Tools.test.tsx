import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Paper } from '@dopamindlabs/writer-paper/react';
import { createDocument } from '@dopamindlabs/writer-paper/core';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { initial, mark, setupSurface } from '@/core/engine/browser/surface.fixture';
import { Tools } from './Tools';

setupSurface();
const click = (name: string) => fireEvent.click(screen.getByRole('button', {name}));

function tools() {
  const ref = createRef<PaperController>();
  const doc = {...createDocument(), strokes:[mark]};
  render(<Paper label="Sheet" initialDocument={doc} initialViewport={initial} ref={ref}><Tools/></Paper>);
  if (!ref.current) throw new Error('Paper not mounted');
  return ref.current;
}

it('edits the selected brush and hides its controls while panning or erasing', () => {
  const api = tools();
  click('Pencil');
  click('Plum');
  expect(api.getBrush('pencil').color).toBe('#945486');
  fireEvent.change(screen.getByLabelText('Custom colour'), {target:{value:'#2355aa'}});
  fireEvent.change(screen.getByLabelText('Brush width'), {target:{value:'17'}});
  expect(api.getBrush('pencil')).toMatchObject({width:17, color:'#2355aa'});
  click('Finger drawing');
  expect(api.getState().fingerDrawing).toBe(true);
  for (const name of ['Pan', 'Eraser']) {
    click(name);
    expect(screen.queryByLabelText('Brush width')).toBeNull();
  }
});

it('deletes only selected ink and supports undo and redo', () => {
  const api = tools();
  click('Select');
  expect(screen.getByRole('button', {name:'Delete selection'})).toBeDisabled();
  act(() => api.select([mark.id]));
  click('Delete selection');
  expect(api.getDocument().strokes).toHaveLength(0);
  click('Undo');
  expect(api.getDocument().strokes).toHaveLength(1);
  click('Redo');
  expect(api.getDocument().strokes).toHaveLength(0);
});

it('zooms, resets and fits the drawing without editing it', () => {
  const api = tools();
  click('Zoom in');
  expect(api.getViewport().zoom).toBe(1.25);
  click('Reset zoom');
  expect(api.getViewport().zoom).toBe(1);
  click('Zoom out');
  expect(api.getViewport().zoom).toBe(0.8);
  click('Fit drawing');
  expect(api.getViewport().x).toBe(15);
  expect(api.getState().canUndo).toBe(false);
});
