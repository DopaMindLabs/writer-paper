import { createStore, entries, set, del } from 'idb-keyval';
import { createDocument, parseDocument, serializeDocument, type PaperDocument } from '@dopamindlabs/writer-paper/core';
import { validateDrawing, serializeDrawing, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { firstCanvas } from './firstCanvas';

type Content = PaperDocument | DrawingDocument;

export const decode = (json: string): Content => {
  const value: unknown = JSON.parse(json);
  return value && typeof value === 'object' && 'version' in value && value.version === 2
    ? validateDrawing(value) : parseDocument(json);
};

export const encode = (paper: Content) =>
  paper.version === 2 ? serializeDrawing(paper) : serializeDocument(paper);

export interface Page {
  id: string;
  title: string;
  paper: Content;
  modified: number;
  frame?: number;
  welcome?: boolean;
  flipbook?: boolean;
  tags?: string[];
  album?: string;
}

export const page = (title = 'Untitled', paper: Content = createDocument()): Page => ({
  id: crypto.randomUUID(), title, paper, modified: Date.now(),
});

export const library = () => {
  const store = createStore('writer-paper', 'pages');
  return {
    async read() {
      const rows = await entries<string, Omit<Page, 'paper'> & {paper: string}>(store);
      return rows.map(([id, data]) => {
        if (typeof data.title !== 'string' || !Number.isFinite(data.modified)) {
          throw new Error('Invalid page metadata');
        }
        const paper = decode(data.paper);
        const frame = data.frame;
        if (frame !== undefined && (paper.version !== 2 || !Number.isInteger(frame) || !paper.frames[frame])) {
          throw new Error('Invalid frame');
        }
        return { ...data, id, paper };
      }).sort((a,b) => b.modified - a.modified);
    },
    async save(item: Page) { await set(item.id, { ...item, paper: encode(item.paper) }, store); },
    remove: (id: string) => del(id, store),
  };
};

export const initialPages = async (store: ReturnType<typeof library>) => {
  const pages = await store.read();
  if (pages.length) return pages;
  return [{...page('Butterfly',firstCanvas()), welcome:true}];
};
