import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { setupCanvas } from '@/app/canvas.fixture';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { App } from './App';
import { page, welcomePage, type Page } from '@/core/storage/pages';

vi.mock('@dopamindlabs/writer-paper/drawing/stage', () => import('@/editor/canvas/stage.fixture'));
vi.mock('@dopamindlabs/writer-paper/drawing/export', () => ({renderDrawing:() => document.createElement('canvas')}));
setupCanvas();

// jsdom lacks the dialog methods. Browser tests use the native dialog.
beforeAll(() => {
  Object.assign(HTMLDialogElement.prototype, {
    show(this: HTMLDialogElement) { this.open = true; },
    showModal(this: HTMLDialogElement) { this.open = true; },
    close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    },
  });
});
afterAll(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'show');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

function editor() {
  const initial = [page('Notes',newCanvas()), page('Draft',newCanvas())];
  const store = {
    batch:async () => undefined,
    read: async () => initial,
    save: vi.fn<(item: Page) => Promise<void>>().mockResolvedValue(undefined),
  };
  render(<App initial={initial} store={store}/>);
  return {initial, ...store};
}

const click = (name: string) => fireEvent.click(screen.getByRole('button', {name}));
const saved = async () => {
  await waitFor(()=>expect(screen.getByRole('main')).toHaveAttribute('aria-busy','false'));
  expect(screen.queryByText('Saved')).toBeNull();
  expect(screen.queryByRole('alert')).toBeNull();
};
const title = () => screen.getByLabelText('Canvas title');
const rename = (value: string) => fireEvent.change(title(), {target:{value}});

it('shuffles the welcome drawing without adding unused butterflies to the gallery', async ()=>{
  const start=welcomePage();
  const save=vi.fn<(item:Page)=>Promise<void>>().mockResolvedValue(undefined);
  render(<App initial={[start]} store={{save,read:async()=>[],batch:vi.fn()}}/>);
  const guide=()=>document.querySelector('.wing-guide')?.innerHTML;
  const sunset=guide();
  expect(sunset).toBeTruthy();
  click('Another drawing');
  const moonlight=guide();
  expect(moonlight).toBeTruthy();
  expect(moonlight).not.toEqual(sunset);
  click('Another drawing');
  expect(guide()).toEqual(sunset);
  click('Another drawing');
  expect(guide()).toEqual(sunset);
  click('Another drawing');
  expect(guide()).toEqual(moonlight);
  expect(screen.getByText('Draw the other half')).toBeVisible();
  expect(save).not.toHaveBeenCalled();
  const surface=screen.getByLabelText('Drawing surface');
  Object.assign(surface,{setPointerCapture:vi.fn()});
  Object.assign(surface.parentElement ?? surface,{getBoundingClientRect:()=>new DOMRect(0,0,1160,780)});
  fireEvent.pointerDown(surface,{clientX:700,clientY:120,pointerId:1});
  fireEvent.pointerUp(surface,{clientX:820,clientY:200,pointerId:1});
  await saved();
  expect(save).toHaveBeenCalledTimes(1);
  expect(save.mock.calls[0][0].welcomeVariation).toBeUndefined();
  expect(guide()).toBeUndefined();
  const doc=save.mock.calls[0][0].paper;
  expect(doc.frames[0].layers[0].marks[0]).not.toEqual(start.paper.frames[0].layers[0].marks[0]);
  expect(doc.frames[0].layers[1].marks).toHaveLength(1);
  expect(screen.queryByText('Draw the other half')).toBeNull();
});

it('keeps unsaved changes editable and retries the same page', async () => {
  const {save, initial} = editor();
  save.mockRejectedValueOnce(new Error('quota'));
  rename('Unsaved');
  const retry=Promise.withResolvers<void>();
  save.mockReturnValueOnce(retry.promise);
  fireEvent.click(await screen.findByRole('button', {name:'Try again'}));
  expect(screen.getByRole('alert')).toBeVisible();
  await act(async ()=>retry.resolve());
  await saved();
  expect(save).toHaveBeenLastCalledWith(expect.objectContaining({title:'Unsaved', id:initial[0].id}));
});

it('does not replace the current save status with an earlier failed write', async () => {
  const {save} = editor();
  const first = Promise.withResolvers<void>();
  save.mockReturnValueOnce(first.promise);
  rename('First');
  expect(screen.getByRole('main')).toHaveAttribute('aria-busy','true');
  rename('Latest');
  await saved();
  await act(async () => { first.reject(new Error('late failure')); });
  await saved();
  expect(title()).toHaveValue('Latest');
});

it('keeps unsaved status if a previous write finishes after the latest failure', async () => {
  const {save} = editor();
  const first = Promise.withResolvers<void>();
  save.mockReturnValueOnce(first.promise).mockRejectedValueOnce(new Error('quota'));
  rename('First');
  rename('Latest');
  const retry = await screen.findByRole('button', {name:'Try again'});
  await act(async () => { first.resolve(); });
  expect(retry).toBeVisible();
  expect(title()).toHaveValue('Latest');
});

it('organises canvases together and restores a deleted current canvas before leaving the gallery',async ()=>{
  const initial=[page('Sun',newCanvas()),page('Moon',newCanvas())];
  const batch=vi.fn().mockResolvedValue(undefined);
  render(<App initial={initial} store={{read:async ()=>initial,save:vi.fn(),batch}}/>);
  click('Gallery');
  const run=(...names:(string|RegExp)[])=>{
    for (const name of names) fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name}));
  };
  const select=()=>run('Select several',/^Sun /,/^Moon /);
  select();
  run('Tags');
  fireEvent.change(screen.getByLabelText('Tag'),{target:{value:'Sky'}});
  await act(async ()=>run('Apply'));
  expect(batch).toHaveBeenCalledWith('save',initial.map(p=>({...p,tags:['Sky']})));
  select();
  run('Move to album');
  fireEvent.change(screen.getByLabelText('Album'),{target:{value:'Night'}});
  await act(async ()=>run('Apply'));
  expect(batch).toHaveBeenLastCalledWith('save',initial.map(p=>({...p,tags:['Sky'],album:'Night'})));
  select();
  await act(async ()=>run('Delete'));
  expect(screen.getByRole('status')).toHaveTextContent('2 canvases deleted');
  await act(async ()=>run('Undo'));
  run('Close');
  expect(screen.getByLabelText('Canvas title')).toHaveValue('Sun');
  click('Gallery');
  select();
  await act(async ()=>run('Delete'));
  run('Close');
  expect(screen.getByRole('button',{name:'Blank canvas'})).toBeVisible();
});
