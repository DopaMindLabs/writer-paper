import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { newCanvas, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing, readPicture, exportDrawing } from '@dopamindlabs/writer-paper/drawing/export';
import { setupSurface, frame } from '../../test/surface';
import { Drawing } from './Drawing';
import { page,initialPages,library } from './pages';
import { download,exportCanvas } from './files';
import { type DrawingProps } from '../workspace/useWorkspace';

vi.mock('@dopamindlabs/writer-paper/drawing/export', () => ({
  pickColour:() => '#4499ff',
  readPicture:vi.fn(),
  exportDrawing:vi.fn(async () => new Blob(['drawing'])),
  renderDrawing:vi.fn(() => document.createElement('canvas')),
}));
const ctx = setupSurface();
const host = {item:page('Study',newCanvas()),select:vi.fn(),remove:vi.fn(),status:'Saved'} as const;
const pixels:ImageData = {colorSpace:'srgb',width:8,height:8,data:new Uint8ClampedArray(256)};
beforeEach(() => {
  localStorage.clear();
  host.select.mockClear();
  host.remove.mockResolvedValue(undefined);
  vi.mocked(readPicture).mockResolvedValue(pixels);
  Object.assign(ctx, {drawImage:vi.fn(),getImageData:() => pixels});
  Object.assign(HTMLDialogElement.prototype,{
    showModal(this: HTMLDialogElement) { this.open=true; },
    close(this: HTMLDialogElement) { this.open=false; },
  });
});
const scope = () => within(screen.queryByRole('dialog') ?? document.body);
function click(...names:(string | RegExp)[]) {
  for (const name of names) fireEvent.click(scope().getByRole('button',{name}));
}
function menu(name:string) {
  click('More');
  fireEvent.click(screen.getByRole('menuitem',{name}));
}
const change = (name:string, value:string) => fireEvent.change(screen.getByLabelText(name), {target:{value}});

function mount(options:Partial<DrawingProps> = {}) {
  const save = vi.fn<(drawing:DrawingDocument) => void>();
  function Host() {
    const [doc, update] = useState(() => newCanvas());
    return <Drawing {...host} pages={[host.item,page('Notes')]} initial={doc}
      save={next => { save(next); update(next); }} {...options}/>;
  }
  render(<Host/>);
  const surface = screen.getByLabelText('Drawing surface');
  Object.assign(surface, {setPointerCapture:vi.fn(), getBoundingClientRect:() => new DOMRect(10,20,960,540)});
  return {surface, save};
}

it('paints a pressure stroke in the chosen layer and stores one edit per gesture', async () => {
  const {surface, save} = mount();
  await act(frame);
  click('Layers'); click('New layer'); click('Close');
  click('Guides'); click('Dots'); click('Close');
  click('Brush'); click('Graphite 2B'); click('Close');
  click('Colour'); change('Hex','#123456');
  fireEvent.keyDown(screen.getByLabelText('Hex'),{key:'Enter'}); click('Close');
  change('Size','15');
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
  click('Layers');
  click('Layer 2 options');
  fireEvent.click(screen.getByRole('menuitem',{name:'Delete'}));
  expect(screen.queryByRole('button',{name:'Layer 2'})).toBeNull();
});

it('blocks hidden and locked ink, cancels interrupted gestures and reports failed renders', () => {
  const {surface, save} = mount();
  click('Layers'); click('New layer'); click('Ink');
  for (const name of ['Hide Ink','Lock layer']) {
    click(name);
    expect(screen.getByText(/unlocked layer/)).toBeVisible();
    save.mockClear();
    fireEvent.pointerDown(surface);
    fireEvent.pointerUp(surface);
    expect(save).not.toHaveBeenCalled();
    click(name==='Hide Ink' ? 'Show Ink' : name);
  }
  click('Close');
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
  render(<Drawing {...host} pages={[]} initial={initial} save={save}/>);
  click('Frame 2');
  expect(save).toHaveBeenCalledWith(initial,1);
});

function stroke(node:HTMLElement) {
  fireEvent.pointerDown(node,{pointerId:1,clientX:120,clientY:120});
  fireEvent.pointerMove(node,{pointerId:1,clientX:160,clientY:150});
  fireEvent.pointerUp(node,{pointerId:1,clientX:210,clientY:190});
}

it('opens an unsaved example and lets the user choose a blank or handwriting page', async () => {
  vi.stubGlobal('Image',class { decode() { return Promise.resolve(); } });
  const [item] = await initialPages({...library(),read:async () => []});
  expect(item).toMatchObject({welcome:true,paper:{frames:[{layers:[{name:'Moth'},{name:'Ink'}]}]}});
  mount({item});
  click('Blank canvas');
  expect(host.select).toHaveBeenCalledWith(expect.objectContaining({title:'Untitled'}));
  click('See a sample');
  expect(host.select).toHaveBeenCalledWith(expect.objectContaining({title:'Alpine study'}));
  click('Trace a picture','Close','Scan a sketch');
  expect(screen.getByRole('dialog',{name:'scan'})).toBeVisible();
  await act(async () => {
    fireEvent.change(screen.getByLabelText('Choose picture'),{target:{files:[new File(['x'],'scan.jpg')]}});
  });
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('imports and traces pictures, reporting invalid images without losing the drawing', async () => {
  const {save} = mount();
  vi.mocked(readPicture).mockRejectedValueOnce(new Error('invalid image'));
  const load = async () => act(async () => {
    fireEvent.change(screen.getByLabelText('Choose picture'),{target:{files:[new File(['x'],'ink.png')]}});
  });
  click('Picture');
  await load();
  expect(screen.getByRole('alert')).toHaveTextContent('Could not add');
  await load();
  expect(save.mock.calls[0][0].frames[0].layers[1]).toMatchObject({locked:true,marks:[{purpose:'trace',exclude:true}]});
  menu('Add picture');
  click('Annotate');
  await load();
  click('Add picture','Image');
  await load();
  expect(save.mock.calls[2][0].frames[0].layers).toHaveLength(7);
});

it('applies starters, templates and tool options without replacing existing marks', async () => {
  const {surface, save} = mount();
  click('Another one','Blot','Another one','Blank');
  change('Template','Timeline');
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers).toHaveLength(2);
  click('Text','Bold');
  stroke(surface);
  expect(screen.getByRole('alert')).toHaveTextContent('Type some text');
  change('Text to place','Study');
  change('Typeface','Caveat');
  change('Font size','24');
  stroke(surface);
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers[1].marks[0]).toMatchObject({body:'Study',font:'Caveat',size:24});
  click('Fill','Straight gradient');
  change('End colour','#999999');
  stroke(surface);
  menu('Annotate');
  click('Arrow');
  stroke(surface);
  click('Select','Invert');
  await act(frame);
  click('Add to selection','Add to selection','Done','Invert','Cut','Paste');
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers[1].marks).toHaveLength(3);
  click('Brush');
  expect(screen.queryByLabelText('Start with')).toBeNull();
});

it('navigates and transforms a selection using the keyboard and pointer', async () => {
  const {surface,save} = mount();
  const key = (key:string,extra={}) => fireEvent.keyDown(window,{key,...extra});
  key('b');
  click('Close');
  stroke(surface);
  key('s');
  click('Rectangle');
  fireEvent.pointerDown(surface,{clientX:50,clientY:60});
  fireEvent.pointerMove(surface,{clientX:230,clientY:240});
  await act(frame);
  fireEvent.pointerUp(surface,{clientX:230,clientY:240});
  await act(frame);
  stroke(surface);
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers[0].marks[0].matrix).toBeDefined();
  key('z',{metaKey:true});
  key('z',{shiftKey:true,ctrlKey:true});
  key('i');
  stroke(surface);
  expect(screen.getByRole('button',{name:'Colour'})).toHaveAttribute('title','Colour, #4499ff');
  key('Escape');
  key('f');
  click('Exit full screen','Full screen','Exit full screen','Zoom in','Fit canvas');
  menu('Flip view');
  stroke(surface);
  key('0',{ctrlKey:true});
  key('1',{metaKey:true});
  key('k',{ctrlKey:true});
  click('Close');
  key('q');
  key('x',{metaKey:true});
  fireEvent.keyDown(screen.getByLabelText('Canvas title'),{key:'t'});
  expect(screen.queryByLabelText('Text to place')).toBeNull();
});

it('interrupts drawing for pinch, wheel zoom and panning', () => {
  const {surface,save} = mount();
  const desk = surface.parentElement;
  if (!desk) throw new Error('Missing artboard');
  const held = new Set<number>();
  Object.assign(desk,{setPointerCapture:(id:number) => held.add(id),hasPointerCapture:(id:number) => held.has(id)});
  const touch = (pointerId:number,clientX:number) => ({pointerId,clientX,pointerType:'touch',clientY:100});
  fireEvent.pointerDown(surface,touch(1,100));
  fireEvent.pointerMove(surface,touch(1,130));
  fireEvent.pointerDown(surface,touch(2,230));
  fireEvent.pointerMove(surface,touch(2,330));
  fireEvent.pointerUp(surface,touch(2,330));
  fireEvent.pointerUp(surface,touch(1,130));
  expect(held.size).toBe(2);
  expect(surface.style.transform).toContain('scale(2');
  expect(save).not.toHaveBeenCalled();
  fireEvent.wheel(desk,{ctrlKey:true,deltaY:-1});
  fireEvent.wheel(desk,{metaKey:true,deltaY:1});
  fireEvent.keyDown(window,{key:' '});
  stroke(surface);
  fireEvent.keyUp(window,{key:' '});
  menu('Move canvas');
  stroke(surface);
  expect(save).not.toHaveBeenCalled();
});

it('previews adjustments and saves customised brushes and palettes on a drawing', () => {
  const {surface,save} = mount();
  click('Guides','vertical','vertical','radial','Close');
  click('Brush','Steady','Edit Fountain pen','Flat','Duplicate','My brushes','Brush 1','Close');
  click('Colour','Palettes','New palette','Pick colour');
  stroke(surface);
  change('Opacity','65');
  stroke(surface);
  click('Adjust','Invert','Apply');
  const doc = save.mock.calls.at(-1)?.[0];
  expect(doc?.brushes).toHaveLength(1);
  expect(doc?.palettes.length).toBeGreaterThan(1);
  expect(doc?.frames[0].layers[0].adjust).toMatchObject({invert:true});
});

it('searches and organises the gallery and handles deletion and import errors', async () => {
  const {surface} = mount();
  change('Canvas title','Figure');
  menu('Rename');
  await act(frame);
  menu('Duplicate');
  menu('Tags');
  change('Album','  Notes ');
  change('Tags, separated by commas','Ink,ink, Diagram');
  click('Done');
  expect(host.select).toHaveBeenLastCalledWith(expect.objectContaining({tags:['ink','Diagram'],album:'Notes'}));
  menu('Gallery');
  click('Sort by name');
  change('Search','empty');
  expect(screen.getByText(/No matching/)).toBeVisible();
  click('Clear search',/^All canvases/,'Delete Study','Cancel','Delete Notes');
  host.remove.mockRejectedValueOnce(new Error('disk'));
  await act(async () => click('Delete'));
  expect(screen.getByText(/Could not delete/)).toBeVisible();
  await act(async () => click('Delete'));
  await act(async () => {
    fireEvent.change(screen.getByLabelText('Import JSON'),{target:{files:[new File(['{}'],'bad.json')]}});
  });
  expect(screen.getByText(/Could not open/)).toBeVisible();
  click('Duplicate Study');
  click('Gallery','Notes','Gallery',/^Study/,'Gallery','See a sample','Gallery','New handwriting page');
  click('Gallery',/^Organise/,'Close','Gallery','New canvas','Create');
  expect(host.select).toHaveBeenCalledWith(expect.objectContaining({flipbook:false}));
  expect(surface).toBeInTheDocument();
});

it('previews focus on a phone, starts flipbooks and reopens preferences', async () => {
  vi.stubGlobal('innerWidth',390);
  vi.useFakeTimers();
  const {surface} = mount();
  menu('New canvas');
  click('Flipbook','Create');
  expect(host.select).toHaveBeenCalledWith(expect.objectContaining({flipbook:true}));
  menu('Flipbook');
  click('Show frames before and after','New frame','Play');
  await act(async () => vi.advanceTimersByTime(110));
  click('Pause');
  menu('Flipbook');
  click('More tools','Text');
  menu('Adjust');
  click('Cancel');
  menu('Full screen');
  click('Exit full screen');
  menu('Preferences');
  click('Buttons and menus','Left','Pen and touch');
  fireEvent.click(screen.getByRole('switch',{name:'Show brush outline'}));
  click('Close');
  fireEvent.pointerMove(surface,{clientX:60,clientY:100});
  expect(document.querySelector('.brush-outline')).toBeVisible();
  fireEvent.pointerLeave(surface);
  expect(document.querySelector('.brush-outline')).not.toBeVisible();
  expect(screen.getByRole('main')).toHaveAttribute('data-hand','Left');
  menu('Focus');
  change('One thing to draw','One leaf');
  click('15 min','Start');
  await act(async () => vi.advanceTimersByTime(900000));
  click('10 more min','End focus');
  expect(screen.queryByLabelText('End focus')).toBeNull();
  expect(surface).toBeVisible();
});

it('recovers unsaved work and sends drawing and layer backups to the download target', async () => {
  vi.stubGlobal('URL',{createObjectURL:() => 'blob:paper',revokeObjectURL:vi.fn()});
  const link = vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(() => {});
  mount({status:'Save failed'});
  click('Try again','Export backup');
  await act(async () => click('Save'));
  expect(exportDrawing).toHaveBeenCalledWith(host.item.paper,expect.objectContaining({format:'png'}));
  click('Export');
  click(/^Paper file/);
  await act(async () => click('Save'));
  await exportCanvas(host.item,{format:'paper',layers:[0]});
  await download(host.item,'svg');
  await expect(exportCanvas(page(),{format:'png'})).rejects.toThrow('Choose a drawing');
  expect(link.mock.instances.map(node => node instanceof HTMLAnchorElement && node.download)).toEqual(['Study.png','Study.json','Study.json','Study.svg']);
});

it('uses pen and touch preferences to undo, redo and open tools without drawing stray strokes', async () => {
  vi.useFakeTimers();
  const {surface,save} = mount();
  const parent = surface.parentElement;
  if (!parent) throw new Error('No artboard');
  Object.assign(parent,{setPointerCapture:vi.fn()});
  stroke(surface);
  const touch = (pointerId:number) => ({pointerId,pointerType:'touch',clientX:40,clientY:100});
  function tap(count:number) {
    for (let i=1;i<=count;i++) fireEvent.pointerDown(surface,touch(i));
    for (let i=1;i<=count;i++) fireEvent.pointerUp(surface,touch(i));
  }
  tap(2);
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers[0].marks).toHaveLength(0);
  tap(3);
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers[0].marks).toHaveLength(1);
  fireEvent.pointerDown(surface,touch(1));
  await act(async () => vi.advanceTimersByTime(600));
  fireEvent.pointerUp(surface,touch(1));
  fireEvent.click(screen.getByRole('menuitem',{name:'Preferences'}));
  click('Pen and touch');
  change('Pen button','Pick colour');
  click('Close');
  fireEvent.pointerDown(surface,{pointerType:'pen',button:2});
  stroke(surface);
  expect(screen.getByRole('button',{name:'Colour'})).toHaveAttribute('title','Colour, #4499ff');
  for (let i=0;i<2;i++) {
    fireEvent.pointerDown(surface,{pointerType:'pen',button:0});
    fireEvent.pointerUp(surface,{pointerType:'pen'});
  }
  expect(screen.getByRole('button',{name:'Eraser'})).toHaveAttribute('aria-pressed','true');
});

it('changes brush size and opacity with keys and duplicates the active layer', () => {
  const {surface,save} = mount();
  for (const key of [']','[','0','4']) fireEvent.keyDown(window,{key});
  expect(screen.getByLabelText('Opacity')).toHaveValue('40');
  fireEvent.keyDown(window,{key:'e',ctrlKey:true});
  expect(screen.getByRole('alert')).toHaveTextContent('editable layer');
  stroke(surface);
  fireEvent.keyDown(window,{key:'j',metaKey:true});
  const layers = save.mock.calls.at(-1)?.[0].frames[0].layers;
  expect(layers).toMatchObject([{name:'Ink'},{name:'Ink copy'}]);
});

it('keeps the first page editable if there is no canvas context for the example', async () => {
  vi.stubGlobal('Image',class { decode() { return Promise.resolve(); } });
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValueOnce(null);
  const [item] = await initialPages({...library(),read:async () => []});
  expect(item).toMatchObject({welcome:true,paper:{version:2,frames:[{layers:[{name:'Ink',marks:[]}]}]}});
});

it('keeps a gallery shortcut pending while the latest edit is saving', () => {
  const view = (status:DrawingProps['status']) =>
    <Drawing {...host} initial={newCanvas()} pages={[host.item]} status={status} save={vi.fn()}/>;
  const {rerender} = render(view('Saving…'));
  fireEvent.keyDown(window,{key:'k',ctrlKey:true});
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.queryByRole('alert')).toBeNull();
  rerender(view('Saved'));
  expect(screen.getByRole('dialog',{name:'gallery'})).toBeVisible();
});
