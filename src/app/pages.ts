import { createStore, entries, set, del } from 'idb-keyval';
import { createDocument, parseDocument, serializeDocument, type PaperDocument } from '@dopamindlabs/writer-paper/core';
import { landscape } from './example';

export interface Page {
  id: string;
  title: string;
  paper: PaperDocument;
  modified: number;
}

export function page(title = 'Untitled', paper = createDocument()): Page {
  return { id: crypto.randomUUID(), title, paper, modified: Date.now() };
}

export function library() {
  const store = createStore('writer-paper', 'pages');
  return {
    async read() {
      const rows = await entries<string, Omit<Page, 'paper'> & {paper: string}>(store);
      return rows.map(([id, data]) => {
        if (typeof data.title !== 'string' || !Number.isFinite(data.modified)) {
          throw new Error('Invalid page metadata');
        }
        return { ...data, id, paper: parseDocument(data.paper) };
      }).sort((a,b) => b.modified - a.modified);
    },
    save: (item: Page) => set(item.id, { ...item, paper: serializeDocument(item.paper) }, store),
    remove: (id: string) => del(id, store),
  };
}

export async function initialPages(store: ReturnType<typeof library>) {
  const pages = await store.read();
  if (pages.length) return pages;
  const first = page('Alpine study', landscape());
  await store.save(first);
  return [first];
}
