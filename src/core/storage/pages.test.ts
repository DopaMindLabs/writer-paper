// @vitest-environment node
import { newCanvas, serializeDrawing } from '@dopamindlabs/writer-paper/drawing';
import 'fake-indexeddb/auto';
import { createStore, get, set } from 'idb-keyval';
import { expect, it } from 'vitest';
import { copyTitle, initialPages, library, page } from './pages';
import { fromFile } from './files';

it('opens the latest editable page and preserves other pages on deletion', async () => {
  const store = library();
  const first = page('Notes', newCanvas());
  await store.save(first);
  const next = {...page('Notes', newCanvas()), modified: first.modified + 100};
  await store.save(next);
  expect(await initialPages(library())).toEqual([next, first]);
  await store.batch('remove', [next]);
  expect(await store.read()).toEqual([first]);
});

it.each([null, {}, {version:2}, {...newCanvas(), version:3}])(
  'rejects a file that is not a complete drawing: %j', async input => {
    const file = new File([JSON.stringify(input)], 'drawing.json');
    await expect(fromFile(file)).rejects.toThrow('Invalid drawing');
  },
);

it.each([
  {title:null}, {modified:NaN}, {modified:1e16}, {album:42}, {tags:'Birds'}, {tags:[false]},
  {tags:Array(251).fill('a')}, {flipbook:1}, {paper:{}}, {frame:0.5}, {title:'A'.repeat(81)},
])(
  'rejects invalid page metadata %j without replacing saved pages', async metadata => {
    const store = library();
    const before = await store.read();
    const item = page('Notes', newCanvas());
    const {id, title, modified, paper} = item;
    await set(id, {title, modified, paper:serializeDrawing(paper), ...metadata}, createStore('writer-paper', 'pages'));
    await expect(initialPages(store)).rejects.toThrow('Invalid page metadata');
    await store.batch('remove', [item]);
    expect(await store.read()).toEqual(before);
  },
);

it('rejects a non-page key even if the record is valid', async () => {
  const item = page('Notes', newCanvas());
  const {title, modified, paper} = item;
  const store = library();
  await set('broken', {title, modified, paper:serializeDrawing(paper)}, createStore('writer-paper', 'pages'));
  await expect(store.read()).rejects.toThrow('Invalid page metadata');
  await store.batch('remove', [{...item, id:'broken'}]);
});

it('keeps the ID in the key and the welcome state out of saved drawings', async () => {
  const store = library();
  const copy = {...page(copyTitle('A'.repeat(80)), newCanvas()), frame:0, tags:['Wings'], album:'Birds', flipbook:true};
  expect(copy.title).toEqual('A'.repeat(75)+' copy');
  await store.save({...copy, welcome:true});
  const data = await get<unknown>(copy.id, createStore('writer-paper', 'pages'));
  expect(data).not.toHaveProperty('welcome');
  expect(data).not.toHaveProperty('id');
  expect(await store.read()).toContainEqual(copy);
  await store.batch('remove', [copy]);
});

it('never restores transient state or an identity from stored metadata', async () => {
  const store = library();
  const item = page('Notes', newCanvas());
  await set(item.id, {...item, id:'other', welcome:true, paper:serializeDrawing(item.paper)}, createStore('writer-paper', 'pages'));
  expect(await store.read()).toContainEqual(item);
  await store.batch('remove', [item]);
});

it('imports and reopens a drawing', async () => {
  const store = library();
  const drawing = newCanvas({paper:{style:'dots'}});
  const item = {...await fromFile(new File([serializeDrawing(drawing)], 'Study.json')), frame:0};
  expect(item).toMatchObject({title:'Study', paper:drawing});
  await store.save(item);
  expect(await store.read()).toContainEqual(item);
  await store.batch('remove', [item]);
});

it('rejects a saved frame outside the drawing', async () => {
  const store = library();
  const invalid = {...page('Frames', newCanvas()), frame:1};
  await store.save(invalid);
  await expect(store.read()).rejects.toThrow('Invalid frame');
  await store.batch('remove', [invalid]);
});

it('saves and removes a group of canvases together',async ()=>{
  const store=library();
  const original=await store.read();
  const pair=[page('A',newCanvas()),page('B',newCanvas())];
  await store.batch('save',pair);
  expect(await store.read()).toEqual(expect.arrayContaining(pair));
  await store.batch('remove',pair);
  expect(await store.read()).toEqual(original);
});
