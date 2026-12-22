// @vitest-environment node
import 'fake-indexeddb/auto';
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
