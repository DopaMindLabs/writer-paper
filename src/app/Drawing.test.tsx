import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { newCanvas, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing } from '@dopamindlabs/writer-paper/drawing/export';
import { setupSurface, frame } from '../../test/surface';
import { Drawing } from './Drawing';

vi.mock('@dopamindlabs/writer-paper/drawing/export', () => ({
  renderDrawing:vi.fn(() => document.createElement('canvas')),
}));
const ctx = setupSurface();
const click = (name:string) => fireEvent.click(screen.getByRole('button',{name}));
const change = (name:string, value:string) => fireEvent.change(screen.getByLabelText(name), {target:{value}});

function mount() {
  Object.assign(ctx, {drawImage:vi.fn()});
  const save = vi.fn<(drawing:DrawingDocument) => void>();
  function Host() {
    const [doc, update] = useState(() => newCanvas());
    return <Drawing initial={doc} save={next => { save(next); update(next); }}/>;
  }
  render(<Host/>);
  const surface = screen.getByLabelText('Drawing surface');
  Object.assign(surface, {setPointerCapture:vi.fn(), getBoundingClientRect:() => new DOMRect(10,20,960,540)});
  return {surface, save};
}

it('paints a pressure stroke in the chosen layer and stores one edit per gesture', async () => {
  const {surface, save} = mount();
  await act(frame);
  click('Add layer');
  change('Paper style','dots');
  change('Brush','graphite');
  change('Ink colour','#123456');
  change('Width','15');
  save.mockClear();
  fireEvent.pointerDown(surface,{clientX:20,clientY:40,pressure:0.6,pointerId:1});
  fireEvent.pointerDown(surface,{pointerId:2});
  fireEvent.pointerMove(surface,{pointerId:2});
  fireEvent.pointerUp(surface,{pointerId:2});
  fireEvent.pointerMove(surface,{clientX:50,clientY:90,pointerId:1});
  await act(frame);
  expect(save).not.toHaveBeenCalled();
  fireEvent.pointerUp(surface,{clientX:70,clientY:100,pointerId:1});
  expect(save).toHaveBeenCalledTimes(1);
  expect(save.mock.calls[0][0]).toMatchObject({
    paper:{style:'dots'},frames:[{layers:[{marks:[]},{marks:[{
      brush:{name:'graphite',colour:'#123456',width:15},
      points:[{x:20,y:40,pressure:expect.closeTo(0.6)},{x:80,y:140},{x:120,y:160}],
    }]}]}],
  });
  click('Undo');
  click('Redo');
  click('Delete layer');
  expect(screen.getByRole('button',{name:'Delete layer'})).toBeDisabled();
});

it('blocks hidden and locked ink, cancels interrupted gestures and reports failed renders', () => {
  const {surface, save} = mount();
  click('Add layer');
  change('Active layer','0');
  for (const name of ['Layer visible','Layer locked']) {
    click(name);
    expect(screen.getByText(/unlocked layer/)).toBeVisible();
    save.mockClear();
    fireEvent.pointerDown(surface);
    fireEvent.pointerUp(surface);
    expect(save).not.toHaveBeenCalled();
    click(name);
  }
  save.mockClear();
  fireEvent.pointerDown(surface);
  fireEvent.pointerCancel(surface);
  fireEvent.pointerDown(surface);
  fireEvent.lostPointerCapture(surface);
  expect(save).not.toHaveBeenCalled();
  vi.mocked(renderDrawing).mockImplementationOnce(() => {throw new Error('render');});
  fireEvent.pointerDown(surface);
  expect(screen.getByRole('alert')).toBeVisible();
  fireEvent.pointerCancel(surface);
  expect(screen.queryByRole('alert')).toBeNull();
  fireEvent.pointerDown(surface);
  fireEvent.pointerUp(surface,{clientX:1e9});
  expect(screen.getByRole('alert')).toBeVisible();
  expect(save).not.toHaveBeenCalled();
});

it('selects a frame without changing its marks', () => {
  const initial = newCanvas();
  initial.frames.push(newCanvas().frames[0]);
  const save = vi.fn();
  render(<Drawing initial={initial} save={save}/>);
  change('Frame','1');
  expect(save).toHaveBeenCalledWith(initial,1);
});
