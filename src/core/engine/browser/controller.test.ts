// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { createPaper } from '@dopamindlabs/writer-paper';
import { createDocument } from '@dopamindlabs/writer-paper/core';
import { exportPNG } from '@dopamindlabs/writer-paper/export';
import { frame, initial, mark, mount, setupSurface } from './surface.fixture';

const draw = setupSurface();
const drawing = { ...createDocument('grid'), strokes: [mark] };

it('requires a label, owns a single surface and detaches listeners on destroy', () => {
  const { api, root, container } = mount();
  expect(root.getAttribute('aria-label')).toBe('Sketch');
  expect(() => createPaper({ container, label: ' ' })).toThrow(/accessible label/);
  expect(() => createPaper({ container, label: 'Second' })).toThrow(/already mounted/);
  const seen = vi.fn();
  const off = api.on('state', seen);
  api.setTheme('dark');
  api.setTheme('dark');
  off();
  api.setReadOnly(true);
  expect(seen).toHaveBeenCalledTimes(1);
  api.destroy();
  api.destroy();
  expect(container.childElementCount).toBe(0);
  expect(() => api.getDocument()).toThrow(/destroyed/);
  createPaper({ container, label: 'Second' }).destroy();
});

it('validates brushes and view changes without queuing redundant events', () => {
  const { api } = mount();
  const view = vi.fn();
  api.on('viewport', view);
  api.setViewport(initial);
  expect(() => api.setViewport({ ...initial, zoom: 0 })).toThrow(/viewport/);
  expect(() => api.setBrush('pen', { width: -1 })).toThrow(/brush setting/);
  const original = api.getBrush('pen');
  api.setBrush('pen', original);
  expect(api.getBrush('pen')).toBe(original);
  api.setBrush('pen', { width: 7 });
  expect(api.getBrush('pen')).toEqual({ ...original, width: 7 });
  api.loadDocument(drawing);
  expect(view).toHaveBeenCalledExactlyOnceWith({ x: 15, y: 0, zoom: 2 });
  api.select(['a', 'unknown', 'a']);
  api.select(['a']);
  expect(api.getState().selection).toEqual(['a']);
  api.loadDocument(createDocument(), initial);
  expect(api.getState().selection).toEqual([]);
  expect(api.getViewport()).toEqual(initial);
});

it('keeps remote edits out of undo and drops only conflicting local history', () => {
  const { api } = mount({ initialDocument: drawing });
  const change = vi.fn();
  api.on('change', change);
  api.setGuide('ruled');
  api.setGuide('ruled');
  api.select(['a']);
  api.moveSelection(0, 0);
  api.moveSelection(20, 1);
  expect(api.getDocument().strokes[0].points[0]).toEqual({ x: 20, y: 1 });
  expect(api.undo()).toBe(true);
  expect(api.getState().canRedo).toBe(true);
  api.applyExternal({ put: [mark], remove: ['missing'] });
  expect(api.getState().canRedo).toBe(true);
  api.applyExternal({ put: [], remove: ['a'] });
  expect(api.getState().selection).toEqual([]);
  expect(api.redo()).toBe(false);
  expect(api.undo()).toBe(true);
  expect(api.getDocument()).toEqual(createDocument('grid'));
  api.applyExternal({ put: [mark], remove: [], guide: 'off' });
  expect(api.redo()).toBe(false);
  expect(api.getDocument().guide).toBe('off');
  expect(change.mock.calls.map(([event]) => event.origin)).toEqual([
    'edit',
    'edit',
    'undo',
    'undo',
  ]);
});

it('limits undo to 200 edits, and allows incoming changes in read-only mode', () => {
  const { api } = mount();
  for (let i = 0; i < 201; i++) api.setGuide(i % 2 ? 'grid' : 'ruled');
  for (let i = 0; i < 200; i++) expect(api.undo()).toBe(true);
  expect(api.undo()).toBe(false);
  expect(api.getDocument().guide).toBe('ruled');
  api.setReadOnly(true);
  expect(api.getState().canRedo).toBe(false);
  expect(() => api.setGuide('off')).toThrow(/read only/);
  api.applyExternal({ put: [mark], remove: [], guide: 'grid' });
  expect(api.getDocument()).toEqual(drawing);
});

it('redraws visible strokes with guides, theme and palette without changing saved ink', () => {
  const { api, root } = mount({ initialDocument: drawing, initialViewport: initial });
  api.setTheme('hc-dark');
  frame();
  expect(draw.moveTo).toHaveBeenCalledWith(0, -150);
  expect(draw.lineTo).toHaveBeenCalledWith(200, 0);
  const palette = {
    paper: '#112233',
    rule: '#eeeeee',
    accent: '#ff00ff',
    colors: { '#252820': '#fffabc' },
  };
  expect(() => api.setDisplayPalette({ ...palette, paper: 'red' })).toThrow(/palette/);
  api.setDisplayPalette(palette);
  frame();
  expect(root.style.backgroundColor).toBe('rgb(17, 34, 51)');
  expect(draw.fill).toHaveBeenCalledTimes(2);
  expect(api.getDocument()).toEqual(drawing);
  api.setDisplayPalette(null);
  api.setTool('hand');
  frame();
  expect(root.style.cursor).toBe('grab');
});

it('returns a scaled PNG and reports encoder and canvas failures', async () => {
  const image = new Blob(['png'], { type: 'image/png' });
  const encode = vi
    .spyOn(HTMLCanvasElement.prototype, 'toBlob')
    .mockImplementationOnce((callback) => callback(image))
    .mockImplementationOnce((callback) => callback(null));
  await expect(
    exportPNG(drawing, { maxEdge: 360, includeGuides: true, background: 'white' }),
  ).resolves.toBe(image);
  expect(draw.fillRect).toHaveBeenCalledWith(0, 0, 360, 60);
  expect(draw.scale).toHaveBeenCalledWith(10, 10);
  expect(encode).toHaveBeenCalledWith(expect.any(Function), 'image/png');
  await expect(exportPNG(drawing)).rejects.toMatchObject({ code: 'EXPORT_FAILED' });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValueOnce(null);
  await expect(exportPNG(drawing)).rejects.toMatchObject({ code: 'EXPORT_FAILED' });
});

it('renders pencil and highlighter dots in dark mode and forgets superseded removals', () => {
  const { api, pointer } = mount({ theme: 'dark' });
  for (const brush of ['pencil', 'highlighter'] as const) {
    api.setTool(brush);
    pointer('down', 1, 1);
    pointer('up', 1, 1);
  }
  frame();
  expect(draw.fill).toHaveBeenCalledTimes(2);
  const original = api.getDocument();
  api.select(original.strokes.map((s) => s.id));
  api.deleteSelection();
  api.applyExternal({ put: original.strokes, remove: [] });
  expect(api.undo()).toBe(false);
  expect(api.getDocument()).toEqual(original);
});
