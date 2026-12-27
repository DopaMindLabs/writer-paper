import { createStore, entries, set, setMany, delMany } from 'idb-keyval';
import { z } from 'zod';
import { parseDrawing, serializeDrawing, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { firstCanvas } from '@/features/templates/data';

const titleLimit = 80;
const pageId = z.uuid();
// Only pick persisted fields. The key owns identity and the welcome state is transient.
const storedPage = z.object({
  title: z.string().max(titleLimit),
  paper: z.string(),
  modified: z.int().min(0).max(8_640_000_000_000_000),
  frame: z.int().nonnegative().optional(),
  flipbook: z.boolean().optional(),
  album: z.string().max(80).optional(),
  // The tag field permits 500 characters, including the commas between names.
  tags: z.array(z.string().min(1).max(500)).max(250).optional(),
});

export type Page = Omit<z.infer<typeof storedPage>, 'paper'> & {
  readonly id: string;
  readonly paper: DrawingDocument;
  readonly welcome?: boolean;
  readonly welcomeVariation?: number;
};

export const page = (title: string, paper: DrawingDocument): Page => ({
  id: crypto.randomUUID(), title, paper, modified: Date.now(),
});

export const copyTitle = (title: string): string => {
  const suffix = ' copy';
  return title.slice(0, titleLimit - suffix.length) + suffix;
};

const readPage = ([key, value]: [IDBValidKey, unknown]): Page => {
  const id = pageId.safeParse(key);
  const data = storedPage.safeParse(value);
  if (!id.success || !data.success) throw new Error('Invalid page metadata');
  const { paper: json, ...metadata } = data.data;
  const paper = parseDrawing(json);
  if (!paper.frames[metadata.frame ?? 0]) throw new Error('Invalid frame');
  return { ...metadata, id: id.data, paper };
};

export type Batch = (operation:'save'|'remove', items:Page[])=>Promise<void>;

const entry = ({id,title,modified,paper,frame,flipbook,album,tags}:Page):[string,unknown] =>
  [id,storedPage.parse({title,modified,paper:serializeDrawing(paper),frame,flipbook,album,tags})];

export const library = () => {
  const store = createStore('writer-paper', 'pages');
  const batch:Batch = async (operation,items) => {
    if (operation==='remove') await delMany(items.map(item=>item.id),store);
    else await setMany(items.map(entry),store);
  };
  return {
    batch,
    read: async () => {
      const rows = await entries<IDBValidKey, unknown>(store);
      return rows.map(readPage).sort((a,b) => b.modified - a.modified);
    },
    save: async (item:Page) => set(...entry(item),store),
  };
};

export const welcomePage = (variation=0) => ({
  ...page('Butterfly',firstCanvas(variation)),welcome:true,welcomeVariation:variation,
});

export const initialPages = async (store: ReturnType<typeof library>) => {
  const pages = await store.read();
  if (pages.length) return pages;
  return [welcomePage()];
};
