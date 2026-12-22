// @vitest-environment node
import 'fake-indexeddb/auto';
import { createStore, set } from 'idb-keyval';
import { expect, it } from 'vitest';
import { initialPages, library, page } from './pages';
import { fromFile } from './files';

it('opens the latest editable page and preserves other pages on deletion', async () => {
  const store = library();
  const [first] = await initialPages(store);
  expect(first.paper.strokes.length).toBeGreaterThan(0);
  const next = {...page('Notes'), modified: first.modified + 100};
  await store.save(next);
  expect(await initialPages(library())).toEqual([next, first]);
  await store.remove(next.id);
  expect(await store.read()).toEqual([first]);
});

it('rejects invalid handwriting documents before adding a page', async () => {
  const file = new File(['{"version":2}'], 'drawing.json');
  await expect(fromFile(file)).rejects.toThrow();
});

it.each([{title: null, modified: 1}, {title: 'Notes', modified: NaN}])(
  'rejects invalid page metadata %j without replacing saved pages', async metadata => {
    const store = library();
    const before = await store.read();
    await set('broken', metadata, createStore('writer-paper', 'pages'));
    await expect(initialPages(store)).rejects.toThrow('Invalid page metadata');
    await store.remove('broken');
    expect(await store.read()).toEqual(before);
  },
);
