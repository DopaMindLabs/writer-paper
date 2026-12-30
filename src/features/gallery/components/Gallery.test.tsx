import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { makeText, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { page, type Page } from '@/core/storage/pages';
import { useWorkspace } from '@/editor/useWorkspace';
import { Gallery } from './Gallery';

vi.mock('@dopamindlabs/writer-paper/drawing/export', () => ({
  renderDrawing: () => document.createElement('canvas'),
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function mount(pages: Page[]) {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const batch = vi.fn().mockResolvedValue(undefined);
  const initial = newCanvas();
  function Host() {
    const w = useWorkspace({ pages, item: pages[0], initial, save: vi.fn(), select: vi.fn(), batch });
    return <Gallery w={w}/>;
  }
  render(<Host/>);
  return batch;
}

function click(...names: (string | RegExp)[]) {
  for (const name of names) fireEvent.click(screen.getByRole('button', { name }));
}

it('finds text in a drawing and filters by album and tag without leaving the gallery', () => {
  vi.useFakeTimers({ now: new Date(2026, 5, 10) });
  const canvas = newCanvas();
  canvas.frames[0].layers[0].marks.push(makeText('Sparrow', {x: 10, y: 25}));
  const study = { ...page('Field', canvas), tags: ['Ink'], album: 'Birds', modified: +new Date(2026, 5, 9) };
  const sketch = { ...page('Sketch', newCanvas()), modified: +new Date(2026, 4, 1) };
  const old = { ...page('Archive', newCanvas()), modified: +new Date(2025, 0, 3) };
  mount([study, sketch, old, page('Notes', newCanvas())]);
  expect(screen.getByText(/^Yesterday/)).toBeVisible();
  expect(screen.getByText(/^1 May ·/)).toBeVisible();
  expect(screen.getByText(/^3 Jan 2025/)).toBeVisible();
  fireEvent.keyDown(window, {key: 'k', ctrlKey: true});
  const search = screen.getByLabelText('Search');
  expect(search).toHaveFocus();
  fireEvent.change(search, { target: { value: '  SPARROW ' } });
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(screen.getByText('Field')).toBeVisible();
  click('Clear search', 'Birds 1');
  expect(screen.getAllByRole('article')).toHaveLength(1);
  click('All canvases 4', 'Ink 1');
  expect(screen.getByText('Field')).toBeVisible();
  expect(screen.queryByText('Notes')).toBeNull();
});

it('preserves selection after a failed move and applies trimmed tags once to each selected page', async () => {
  const item = { ...page('Field', newCanvas()), tags: ['Ink'] };
  const notes = page('Notes', newCanvas());
  const batch = mount([item, notes]);
  click('Select several', /^Field /, /^Notes /, /^Notes /, 'Move to album');
  expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Album'), { target: { value: ' Birds ' } });
  batch.mockRejectedValueOnce(new Error('disk'));
  await act(async () => click('Apply'));
  expect(screen.getByRole('alert')).toHaveTextContent('Could not organise the canvases');
  await act(async () => click('Apply'));
  expect(batch).toHaveBeenLastCalledWith('save', [{ ...item, album: 'Birds' }]);
  click('Select several', /^Field /, /^Notes /, 'Tags');
  fireEvent.change(screen.getByLabelText('Tag'), { target: { value: ' Ink ' } });
  await act(async () => click('Apply'));
  expect(batch).toHaveBeenLastCalledWith('save', [item, { ...notes, tags: ['Ink'] }]);
});

it('allows another undo after the store fails to restore a batch', async () => {
  const pages = [page('', newCanvas()), page('Notes', newCanvas())];
  const batch = mount(pages);
  click('Select several', /^Untitled /, /^Notes /);
  await act(async () => click('Delete'));
  expect(screen.getByRole('status')).toHaveTextContent('2 canvases deleted');
  batch.mockRejectedValueOnce(new Error('disk'));
  await act(async () => click('Undo'));
  expect(screen.getByRole('alert')).toHaveTextContent('Could not restore the canvases');
  click('Dismiss');
  await act(async () => click('Undo'));
  expect(batch).toHaveBeenLastCalledWith('save', pages);
  expect(screen.queryByRole('status')).toBeNull();
});
