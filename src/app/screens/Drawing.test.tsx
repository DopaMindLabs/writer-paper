import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { newCanvas, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { readPicture, exportDrawing, exportVideo } from '@dopamindlabs/writer-paper/drawing/export';
import { setupCanvas, frame } from '@/app/canvas.fixture';
import { show } from '@/editor/canvas/stage.fixture';
import { Drawing } from './Drawing';
import { page,initialPages,library } from '@/core/storage/pages';
import { exportCanvas } from '@/core/storage/files';
import { type DrawingProps } from '@/editor/useWorkspace';

vi.mock('@dopamindlabs/writer-paper/drawing/stage', () => import('@/editor/canvas/stage.fixture'));
vi.mock('@dopamindlabs/writer-paper/drawing/export', () => ({
  exportVideo:vi.fn(async () => new Blob(['video'])),
  readPicture:vi.fn(),
  exportDrawing:vi.fn(async () => new Blob(['drawing'])),
  renderDrawing:vi.fn(() => document.createElement('canvas')),
}));
const ctx = setupCanvas();
const host = {item:page('Study',newCanvas()),select:vi.fn(),batch:vi.fn(),status:'Saved'} as const;
const pixels:ImageData = {colorSpace:'srgb',width:8,height:8,data:new Uint8ClampedArray(256)};
beforeEach(() => {
  localStorage.clear();
  host.select.mockClear();
  host.batch.mockResolvedValue(undefined);
  vi.mocked(readPicture).mockResolvedValue(pixels);
  Object.assign(ctx, {getImageData:() => pixels});
  Object.assign(HTMLDialogElement.prototype,{
    show(this:HTMLDialogElement) { this.open=true; },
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
    return <Drawing {...host} pages={[host.item,page('Notes',newCanvas())]} initial={doc}
      save={next => { save(next); update(next); }} {...options}/>;
  }
  render(<Host/>);
  const surface = screen.getByLabelText('Drawing surface');
  Object.assign(surface, {setPointerCapture:vi.fn(), getBoundingClientRect:() => new DOMRect(10,20,960,540)});
  if (surface.parentElement) surface.parentElement.getBoundingClientRect=surface.getBoundingClientRect;
  return {surface, save};
}

it('paints a pressure stroke in the chosen layer and stores one edit per gesture', async () => {
  const {surface, save} = mount();
  await act(frame);
  click('Layers'); click('New layer'); click('Close');
  click('Guides','Dots'); fireEvent.keyDown(window,{key:'Escape'});
  click('Brush'); click('Graphite 2B'); click('Close');
  click('Colour'); change('Hex','#123456');
  fireEvent.keyDown(screen.getByLabelText('Hex'),{key:'Enter'}); click('Close');
  click('Size and opacity');
  change('Size','15');
  fireEvent.keyDown(window,{key:'Escape'});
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
    expect(screen.getByRole('dialog',{name:'layers'})).toBeVisible();
    click(name==='Hide Ink' ? 'Show Ink' : name);
  }
  click('Close');
  save.mockClear();
  fireEvent.pointerDown(surface);
  fireEvent.pointerCancel(surface);
  fireEvent.pointerDown(surface);
  fireEvent.lostPointerCapture(surface);
  expect(save).not.toHaveBeenCalled();
  show.mockImplementationOnce(() => {throw new Error('render');});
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

it('opens an unsaved example and lets the user choose a blank page or a sample', async () => {
  const [item] = await initialPages({...library(),read:async () => []});
  expect(item).toMatchObject({welcome:true,paper:{frames:[{layers:[{name:'Butterfly'},{name:'Ink'}]}]}});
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

it('imports directly from the welcome header and keeps the prompt on a bad file',async ()=>{
  const [item]=await initialPages({...library(),read:async()=>[]});
  mount({item});
  const open=async (text:string)=>act(async()=>{
    fireEvent.change(screen.getByLabelText('Import'),{target:{files:[new File([text],'Sketch.json')]}});
  });
  await open('broken');
  expect(screen.getByRole('alert')).toHaveTextContent('Could not open Sketch.json');
  expect(screen.getByText('Draw the other half')).toBeVisible();
  await open(JSON.stringify(newCanvas()));
  expect(host.select).toHaveBeenCalledWith(expect.objectContaining({title:'Sketch'}));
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

it('repaints the visible part of the drawing when the desk changes size',async () => {
  const {surface,save}=mount();
  await act(frame);
  const desk=surface.closest('.artboard');
  if (!desk) throw new Error('Missing artboard');
  desk.getBoundingClientRect=()=>new DOMRect(10,20,464,254);
  fireEvent(window,new Event('resize'));
  expect(show).toHaveBeenLastCalledWith(expect.anything(),expect.objectContaining({
    view:{x:0,y:0,width:960,height:540},scale:1,
  }));
  expect(surface.style.width).toBe('50%');
  expect(surface.style.height).toBe('50%');
  expect(save).not.toHaveBeenCalled();
});

it('follows the visible part of a magnified browser window as it scrolls',async ()=>{
  const viewport=Object.assign(new EventTarget(),{offsetLeft:10,offsetTop:20,width:480,height:270,scale:2});
  vi.stubGlobal('visualViewport',viewport);
  vi.stubGlobal('devicePixelRatio',2);
  const {surface,save}=mount();
  const desk=surface.closest('.artboard');
  if (!desk) throw new Error('Missing artboard');
  desk.getBoundingClientRect=surface.getBoundingClientRect;
  await act(frame);
  const region=()=>show.mock.calls.at(-1)?.[1];
  expect(region()).toMatchObject({scale:2,view:{x:0,y:0,width:992,height:572}});
  viewport.offsetLeft=490;
  viewport.offsetTop=290;
  act(()=>{ viewport.dispatchEvent(new Event('scroll')); });
  expect(region()).toMatchObject({scale:2,view:{x:928,y:508,width:992,height:572}});
  viewport.scale=1;
  act(()=>{ viewport.dispatchEvent(new Event('resize')); });
  expect(region()).toMatchObject({scale:1,view:{x:0,y:0,width:1920,height:1080}});
  expect(save).not.toHaveBeenCalled();
});

it('uses the pen menu for canvas actions and switches from a selection to its layer mask',()=>{
  const {surface,save}=mount();
  const quick=(name:string)=>{
    fireEvent.pointerDown(surface,{pointerType:'pen',button:2,clientX:240,clientY:180});
    click(name);
  };
  stroke(surface);
  quick('Undo');
  expect(screen.getByRole('button',{name:'Redo'})).toBeEnabled();
  click('Redo');
  quick('Colour');
  click('Close');
  quick('Pick colour');
  stroke(surface);
  expect(screen.getByRole('button',{name:'Colour'})).toHaveAttribute('title','Colour, #4499ff');
  quick('Flip view');
  expect(surface.parentElement?.style.transform).toContain('scale(-1');
  quick('Move canvas');
  expect(surface.style.cursor).toBe('grab');
  quick('Select');
  click('Invert','Layers','Mask selection');
  const layer=()=>save.mock.calls.at(-1)?.[0].frames[0].layers[0];
  expect(layer()?.mask).toHaveLength(4);
  click('Mask selection');
  expect(layer()?.mask).toBeUndefined();
});

it('fades other layers during focus without changing their saved opacity', async ()=>{
  const {save}=mount();
  click('Layers','New layer','Close');
  menu('Focus');
  toggle('Fade the other layers');
  click('Start');
  await act(frame);
  expect(show.mock.calls.at(-1)?.[0].frames[0].layers.map(layer=>layer.opacity)).toEqual([0.25,1]);
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers[0].opacity).toBe(1);
});

it('keeps pinch moves that arrive before the previous animation frame has committed', () => {
  const {surface}=mount();
  const desk=surface.closest('.artboard');
  if (!desk) throw new Error('Missing artboard');
  Object.assign(desk,{setPointerCapture:vi.fn(),hasPointerCapture:()=>true});
  const touch=(pointerId:number,clientX:number)=>({pointerId,clientX,pointerType:'touch',clientY:100});
  fireEvent.pointerDown(surface,touch(1,100));
  fireEvent.pointerDown(surface,touch(2,200));
  act(()=>{
    fireEvent.pointerMove(surface,touch(2,250));
    frame();
    fireEvent.pointerMove(surface,touch(2,400));
    frame();
  });
  fireEvent.pointerUp(surface,touch(2,400));
  fireEvent.pointerUp(surface,touch(1,100));
  expect(surface.parentElement?.style.getPropertyValue('--zoom')).toBe('3');
  expect(surface.parentElement?.style.left).toBe('780px');
});

it('zooms in and out at the pointer over the paper without editing it', () => {
  const {surface, save} = mount();
  const page = surface.parentElement;
  if (!page) throw new Error('Missing drawing page');
  const wheel = {clientX:250, clientY:170, cancelable:true};
  expect(fireEvent.wheel(surface,{...wheel,deltaY:-100})).toBe(false);
  expect(page).toHaveStyle({left:'60px',top:'30px'});
  expect(page.style.getPropertyValue('--zoom')).toBe('1.25');
  expect(fireEvent.wheel(surface,{...wheel,deltaY:0})).toBe(true);
  page.getBoundingClientRect = () => new DOMRect(-50,-17.5,1200,675);
  fireEvent.wheel(surface,{...wheel,deltaY:100,ctrlKey:true});
  expect(page).toHaveStyle({left:'0px',top:'0px'});
  expect(page.style.getPropertyValue('--zoom')).toBe('1');
  expect(save).not.toHaveBeenCalled();
});

it('zooms with the keyboard outside text fields and leaves browser shortcuts alone', () => {
  const { surface } = mount();
  const zoom = () => surface.parentElement?.style.getPropertyValue('--zoom');
  fireEvent.keyDown(screen.getByLabelText('Canvas title'), { key:'-' });
  fireEvent.keyDown(window, { key:'+', ctrlKey:true });
  expect(zoom()).toBe('1');
  fireEvent.keyDown(window, { key:'+' });
  expect(zoom()).toBe('1.25');
  fireEvent.keyDown(window, { key:'-' });
  expect(zoom()).toBe('1');
});

it('ignores plain scrolling on the desk and keeps the canvas steady at the zoom limits', () => {
  const { surface } = mount();
  const page = surface.parentElement;
  const desk = surface.closest('.artboard');
  if (!desk || !page) throw new Error('Missing drawing page');
  expect(fireEvent.wheel(desk,{deltaY:-100,cancelable:true})).toBe(true);
  expect(page.style.getPropertyValue('--zoom')).toBe('1');
  for (const [deltaY, limit] of [[100, '0.1'], [-100, '8']] as const) {
    act(() => {
      for (let i=0; i<21; i++) fireEvent.wheel(desk,{deltaY,metaKey:true});
    });
    expect(page.style.getPropertyValue('--zoom')).toBe(limit);
    fireEvent.wheel(surface,{deltaY,clientX:20,clientY:100});
    expect(page).toHaveStyle({left:'0px',top:'0px'});
  }
});

it('applies each zoom step in a burst of trackpad events',()=>{
  const {surface}=mount();
  act(()=>{
    for (let i=0;i<10;i++) fireEvent.wheel(surface,{ctrlKey:true,deltaY:-1});
  });
  expect(surface.parentElement?.style.getPropertyValue('--zoom')).toBe('8');
});

it('interrupts drawing for pinch, wheel zoom and panning', () => {
  const {surface,save} = mount();
  const desk = surface.parentElement?.parentElement;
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
  expect(surface.parentElement?.style.getPropertyValue('--zoom')).toBe('2');
  expect(surface.parentElement?.style.left).toBe('360px');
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
  click('Guides');
  fireEvent.click(screen.getByRole('menuitem',{name:'Symmetry'}));
  click('Vertical','Vertical','Radial');
  fireEvent.keyDown(window,{key:'Escape'});
  click('Brush','Steady','Edit Fountain pen','Flat','Duplicate','My brushes','Brush 1','Close');
  click('Colour','Palettes','New palette','Pick colour');
  stroke(surface);
  click('Size and opacity');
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
  change('Name','New name');
  click('Apply');
  await act(frame);
  menu('Duplicate');
  menu('Tags');
  change('Album','  Notes ');
  change('Tags, separated by commas','Ink,ink, Diagram');
  click('Apply');
  expect(host.select).toHaveBeenLastCalledWith(expect.objectContaining({tags:['ink','Diagram'],album:'Notes'}));
  menu('Gallery');
  click('Sort');
  change('Search','empty');
  expect(screen.getByText(/No matching/)).toBeVisible();
  click('Clear search',/^All canvases/,'Select several',/^Study /,'Stop selecting','Select several',/^Notes /);
  host.batch.mockRejectedValueOnce(new Error('disk'));
  await act(async () => click('Delete'));
  expect(screen.getByText(/Could not delete/)).toBeVisible();
  await act(async () => click('Delete'));
  await act(async () => {
    fireEvent.change(screen.getByLabelText('Import JSON'),{target:{files:[new File(['{}'],'bad.json')]}});
  });
  expect(screen.getByText(/Could not open/)).toBeVisible();
  click('Dismiss');
  await act(async ()=>click('Undo'));
  click('Select several',/^Study /);
  await act(async ()=>click('Duplicate'));
  click('Close');
  click('Gallery',/^Notes /,'Gallery',/^Study/,'Gallery','Gallery options','See a sample');
  click('Gallery','New canvas','Create');
  expect(host.select).toHaveBeenCalledWith(expect.objectContaining({flipbook:false}));
  expect(surface).toBeInTheDocument();
});

it('copies just the drawing from More and preserves organisation when copying a gallery tile', async () => {
  const item = {...page('Panels',newCanvas()), album:'Journal', tags:['Study']};
  mount({item, pages:[item]});
  menu('Duplicate');
  const drawing = host.select.mock.lastCall?.[0];
  expect(drawing).toMatchObject({title:'Panels copy', paper:item.paper});
  expect(drawing).not.toHaveProperty('album');
  expect(drawing).not.toHaveProperty('tags');
  menu('Gallery');
  click('Select several',/^Panels /);
  await act(async ()=>click('Duplicate'));
  expect(host.batch).toHaveBeenLastCalledWith('save',[expect.objectContaining({
    title:'Panels copy', album:'Journal', tags:['Study'],
  })]);
});

it('previews focus on a phone, starts flipbooks and reopens settings', async () => {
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
  click('More','Adjust','Close','More','Full screen');
  click('Exit full screen');
  menu('Settings');
  click('Buttons','Left','Back','Pen and touch');
  fireEvent.click(screen.getByRole('switch',{name:'Show brush outline'}));
  click('Back','Back');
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
  const share=vi.fn();
  vi.stubGlobal('navigator',{share});
  mount({status:'Save failed'});
  click('Gallery');
  expect(screen.queryByRole('dialog')).toBeNull();
  click('Try again','Export');
  await act(async ()=>click('Share'));
  expect(share).toHaveBeenCalledWith({title:'Study',files:[expect.objectContaining({name:'Study.png'})]});
  await act(async () => click('Export'));
  expect(exportDrawing).toHaveBeenCalledWith(host.item.paper,expect.objectContaining({format:'png'}));
  click('Export');
  click(/^Paper file/);
  await act(async () => click('Export'));
  await exportCanvas(host.item,{format:'paper',layers:[0]});
  await exportCanvas(host.item,{format:'svg'});
  expect(link.mock.instances.map(node => node instanceof HTMLAnchorElement && node.download)).toEqual(['Study.png','Study.json','Study.json','Study.svg']);
});

it('uses pen and touch settings to undo, redo and open tools without drawing stray strokes', async () => {
  vi.useFakeTimers();
  const {surface,save} = mount();
  const parent = surface.parentElement?.parentElement;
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
  click('Eraser');
  expect(screen.getByRole('button',{name:'Eraser'})).toHaveAttribute('aria-pressed','true');
  click('Brush');
  menu('Settings');
  click('Pen and touch');
  change('Pen button','Pick colour');
  click('Back');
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
  click('Size and opacity');
  expect(screen.getByLabelText('Opacity')).toHaveValue('40');
  fireEvent.keyDown(window,{key:'Escape'});
  fireEvent.keyDown(window,{key:'e',ctrlKey:true});
  expect(screen.getByRole('alert')).toHaveTextContent('editable layer');
  stroke(surface);
  fireEvent.keyDown(window,{key:'j',metaKey:true});
  const layers = save.mock.calls.at(-1)?.[0].frames[0].layers;
  expect(layers).toMatchObject([{name:'Ink'},{name:'Ink copy'}]);
});

it('builds the editable butterfly without decoding a picture or requiring a canvas context', async () => {
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValueOnce(null);
  const [item] = await initialPages({...library(),read:async () => []});
  const [wing,ink] = item.paper.frames[0].layers;
  expect(wing.marks.every(mark => mark.kind==='polygon' || mark.kind==='line' || mark.kind==='ellipse')).toBe(true);
  expect(ink.marks).toHaveLength(0);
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

it('keeps the pen in charge when a palm lands or leaves during a line', async () => {
  const {surface, save} = mount();
  const pen = {pointerType:'pen',pointerId:1,clientX:40,clientY:100,pressure:0.6};
  const palm = {pointerType:'touch',pointerId:2,clientX:172,clientY:100};
  fireEvent.pointerDown(surface,palm);
  fireEvent.pointerDown(surface,pen);
  fireEvent.pointerUp(surface,palm);
  fireEvent.pointerDown(surface,{...palm,pointerId:3});
  fireEvent.pointerMove(surface,{...pen,clientX:140});
  await act(frame);
  fireEvent.pointerUp(surface,{...pen,clientX:150});
  fireEvent.pointerUp(surface,{...palm,pointerId:3});
  expect(save).toHaveBeenCalledTimes(1);
  expect(save.mock.calls[0][0].frames[0].layers[0].marks[0]).toMatchObject({
    points:[{x:60,pressure:expect.closeTo(0.6)},{x:260},{x:280}],
  });
});

const toggle=(name:string)=>fireEvent.click(scope().getByRole('switch',{name}));
function slide(name:string,n:number) {
  fireEvent.change(scope().getByRole('slider',{name}),{target:{value:String(n)}});
}

it('keeps a docked tablet panel open without dropping the pen', async () => {
  vi.stubGlobal('navigator',{...navigator,maxTouchPoints:5});
  const {surface,save}=mount();
  expect(screen.queryByRole('button',{name:'Finger drawing'})).toBeNull();
  expect(screen.queryByLabelText('Brush preset')).toBeNull();
  click('Starters','Blot','Brush','Graphite 2B');
  expect(screen.queryByRole('dialog')).toBeNull();
  click('Brush','Marker','Full screen','Exit full screen');
  click('More');
  const search=screen.getByLabelText('Find a tool');
  fireEvent.change(search,{target:{value:'Flip'}});
  fireEvent.keyDown(screen.getByRole('menuitem',{name:'Flip view'}),{key:'ArrowDown'});
  fireEvent.keyDown(window,{key:'Escape'});
  expect(screen.queryByRole('dialog')).toBeNull();
  click('Layers');
  fireEvent.pointerDown(surface,{clientX:110,clientY:75,pointerId:6});
  const move=new PointerEvent('pointermove',{bubbles:true,pointerId:6,clientX:140,clientY:78});
  Object.assign(move,{getCoalescedEvents:()=>[new PointerEvent('pointermove',{clientX:130,clientY:77}),move]});
  fireEvent(surface,move);
  await act(frame);
  fireEvent.pointerUp(surface,{clientX:150,clientY:80,pointerId:6});
  expect(screen.getByRole('dialog',{name:'layers'})).toBeVisible();
  click('Close');
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers[1].marks[0]).toMatchObject({
    brush:{name:'marker'},points:[{x:200},{x:240},{x:260},{x:280}],
  });
  const calls=save.mock.calls.length;
  fireEvent.pointerDown(surface);
  fireEvent.blur(window);
  fireEvent.pointerUp(surface);
  expect(save).toHaveBeenCalledTimes(calls);
});

it('tunes a brush and uses its saved pressure, texture and variation settings', () => {
  const {surface,save}=mount();
  menu('Settings');
  click('Pen and touch');
  toggle('Draw with the pen only');
  click('Back','Brush','Pencils','Find a brush');
  change('Search brushes','graphite');
  click('Graphite 2B','Find a brush','Steady','Snap angles');
  slide('Steadiness',23);
  click('Edit Graphite 2B','Flat');
  slide('Rotation',12);
  toggle('Turn with the stroke');
  click('Texture','Wood');
  slide('Scale',200);
  slide('Depth',27);
  toggle('Invert texture');
  click('Pen');
  for (const name of ['Size','Size','Tilt widens the stroke','Barrel turn rotates the brush']) toggle(name);
  click('Variation');
  slide('Angle',28);
  click('Duplicate','My brushes','Brush 1','Close');
  stroke(surface);
  expect(save.mock.calls.at(-1)?.[0].brushes[0]).toMatchObject({
    texture:'wood',scale:2,depth:0.27,invert:true,tip:'flat',angle:12,follow:true,tilt:true,twist:true,
    variation:{angle:0.28},pressure:{size:[0.2,0.65,1]},
  });
});

it('samples palettes, edits colour channels and adjusts a chosen layer', () => {
  const {save}=mount();
  click('Colour');
  change('Ink colour','#007799');
  fireEvent.keyDown(screen.getByRole('slider',{name:'Shade'}),{key:'ArrowDown'});
  click('Random colour','Sliders','HSV');
  slide('Red',188);
  slide('Hue',120);
  slide('Saturation',50);
  slide('Brightness',60);
  click('Harmony','Opposite');
  fireEvent.click(screen.getByRole('group',{name:'Related colours'}).querySelectorAll('button')[1]);
  click('Palettes','New palette',/^Add Palette .* to favourites/,'Favourites');
  expect(save.mock.calls.at(-1)?.[0].palettes[0].favourite).toBe(true);
  click('Close','Adjust','Greyscale','Reset','Shadows');
  slide('Cyan to red',42);
  slide('Brightness',19);
  click('Apply','Layers','Lock transparency');
  change('Blend','Multiply');
  slide('Opacity',60);
  click('Close');
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers[0]).toMatchObject({
    alphaLock:true,opacity:0.6,blend:'multiply',adjust:{brightness:0.19,shadows:[0.42,0,0]},
  });
});

it('starts with empty ink even after choosing a blot on the previous canvas', () => {
  const {save} = mount();
  click('Blot');
  expect(save.mock.lastCall?.[0].frames[0].layers[0].name).toBe('blot');
  menu('New canvas');
  click('Create');
  expect(host.select.mock.lastCall?.[0].paper.frames).toEqual(newCanvas().frames);
});

it('stores drawing settings and applies custom dimensions without altering existing pages', async () => {
  const {save}=mount();
  menu('Settings');
  expect(screen.queryByText('New canvas opens with')).toBeNull();
  click('Grid','Green lines');
  slide('Spacing',39);
  slide('Strength',32);
  for (const name of ['Scale with the canvas','Snap to the lines','Show in exports']) toggle(name);
  click('Buttons','Move Text earlier','Remove Fill','Add Fill');
  toggle('Hide while drawing');
  click('Pen and touch');
  toggle('Draw with the pen only');
  click('Back');
  menu('New canvas');
  click(/^Screen /,'Portrait','Landscape');
  change('Unit','mm');
  change('Width','127');
  change('Height','254');
  change('Resolution (dpi)','100');
  click('Cream','Ruled','Create');
  expect(host.select).toHaveBeenCalledWith(expect.objectContaining({paper:expect.objectContaining({
    width:500,height:1000,background:'#fff9e8',paper:expect.objectContaining({style:'ruled',strength:0.32,snap:true}),
  })}));
  expect(save).not.toHaveBeenCalled();
  click('Gallery');
  await act(frame);
  click('New tag','Close','Gallery','New album','Close','Gallery','Settings','Back');
});

it('reorders and joins layers, then edits the timing and order of frames', () => {
  const {surface,save}=mount();
  stroke(surface);
  click('Layers','New layer');
  function action(layer:string,name:string) {
    click(layer+' options');
    fireEvent.click(scope().getByRole('menuitem',{name}));
  }
  action('Ink','Move up');
  action('Ink','Clip to layer below');
  action('Ink','Flip across');
  action('Ink','Flip down');
  action('Ink','Join marks to layer below');
  expect(save.mock.calls.at(-1)?.[0].frames[0].layers[0].marks).toHaveLength(1);
  click('Lock layer');
  action('Layer 2','Clear');
  expect(screen.getByRole('alert')).toHaveTextContent('not possible');
  click('Close');
  menu('Flipbook');
  click('Duplicate frame','Slower','Faster','First frame','Last frame','Loop','Delete frame');
  expect(save.mock.calls.at(-1)?.[0].frames).toHaveLength(1);
  menu('Flipbook');
  menu('Focus');
  change('One thing to draw','A bridge');
  click('Select','Layers','Colour');
  toggle('Show time');
  toggle('Fade the other layers');
  click('Start','Layers','Close','End focus');
});

it('can revert a phone edit and recover the tool list after a cancelled gesture', () => {
  vi.stubGlobal('innerWidth',390);
  const {surface,save}=mount();
  stroke(surface);
  click('Undo','Redo','More tools','Shapes');
  fireEvent.pointerDown(surface,{pointerId:5});
  fireEvent.pointerCancel(surface,{pointerId:5});
  expect(save).toHaveBeenCalledTimes(3);
  click('More tools','Move canvas','Brush','Layers');
  fireEvent(screen.getByRole('dialog'),new Event('cancel',{cancelable:true}));
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('uses the same tool positions and controls as the drawing stories', () => {
  const {surface}=mount();
  const tools=screen.getByRole('group',{name:'Drawing tools'});
  expect(within(tools).getByRole('button',{name:'Undo'})).toBeDisabled();
  expect(screen.queryByText('Saved')).toBeNull();
  expect(screen.queryByRole('slider',{name:'Size'})).toBeNull();
  const button=within(tools).getByRole('button',{name:'Size and opacity'});
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-expanded','true');
  const size=screen.getByRole('slider',{name:'Size'});
  expect(size).not.toHaveAttribute('aria-orientation','vertical');
  expect(screen.getByRole('img',{name:'Stroke at this size and opacity'})).toBeVisible();
  slide('Size',7.5);
  expect(size).toHaveAttribute('aria-valuetext','7.5 px');
  fireEvent.click(within(tools).getByRole('button',{name:'Colour'}));
  expect(screen.getByRole('button',{name:'Wheel'})).toHaveAttribute('aria-current','true');
  fireEvent.keyDown(screen.getByRole('slider',{name:'Shade'}),{key:'ArrowRight'});
  click('Close');
  stroke(surface);
  expect(within(tools).getByRole('button',{name:'Undo'})).toBeEnabled();
});

it('stops previewing frames when full screen hides playback controls', () => {
  const {surface,save}=mount();
  menu('Flipbook');
  click('New frame','Play','Full screen');
  save.mockClear();
  stroke(surface);
  expect(save).toHaveBeenCalledOnce();
  click('Exit full screen');
  expect(screen.getByRole('button',{name:'Play'})).toBeVisible();
});

it('keeps a four-button Minimal bar and exposes the other tools through More', () => {
  const {surface,save}=mount();
  menu('Layouts');
  click('Left','Minimal','Use Minimal');
  const bar=screen.getByRole('group',{name:'Drawing tools'});
  expect(within(bar).getAllByRole('button').map(b=>b.getAttribute('aria-label')))
    .toEqual(['Pen','Eraser','Colour','Undo']);
  expect(screen.queryByLabelText('Canvas title')).toBeNull();
  click('Pen','Pencil');
  slide('Opacity',50);
  stroke(surface);
  expect(save.mock.lastCall?.[0].frames[0].layers[0].marks[0]).toMatchObject({brush:{name:'graphite',opacity:0.5}});
  click('Undo','More','Redo','More','Shapes');
  menu('Layouts');
  click('Painting','Use Painting');
  expect(screen.getByRole('group',{name:'Colour strip'})).toBeVisible();
  click('Smudge');
  expect(screen.getByRole('button',{name:'Smudge'})).toHaveAttribute('aria-pressed','true');
  click('Pick colour');
  stroke(surface);
  menu('Layouts');
  click('Change buttons','Back');
  menu('Arrange buttons');
  click('Back');
  menu('Layouts');
  click('Standard','Use Standard');
  expect(screen.getByLabelText('Canvas title')).toBeVisible();
});

it('resizes the canvas, stores a layer and inserts a separate editable copy', () => {
  const {surface,save}=mount();
  menu('Canvas size');
  fireEvent.change(screen.getByRole('spinbutton',{name:/Width/}),{target:{value:'640'}});
  fireEvent.change(screen.getByRole('spinbutton',{name:/Height/}),{target:{value:'480'}});
  fireEvent.click(screen.getByText('Paper settings'));
  click('Grid','Blue lines');
  toggle('Snap to the lines');
  toggle('Show in exports');
  click('Apply');
  expect(save.mock.lastCall?.[0]).toMatchObject({
    width:640,height:480,paper:{style:'grid',snap:true,includeInExport:true,colour:'#537dad'},
  });
  stroke(surface);
  menu('Elements');
  click('Layers','Elements','Save layer as element','Ink');
  const layers=save.mock.lastCall?.[0].frames[0].layers;
  expect(layers).toHaveLength(2);
  expect(layers?.[1].marks).toHaveLength(1);
  click('Undo','Layers','Picture as layer','Close');
  expect(save.mock.lastCall?.[0].frames[0].layers).toHaveLength(1);
});

it('records edits, pauses and retries a failed video export', async () => {
  const {surface}=mount();
  vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>undefined);
  vi.stubGlobal('URL',{createObjectURL:vi.fn(),revokeObjectURL:vi.fn()});
  stroke(surface);
  menu('Time-lapse');
  toggle('Keep recording');
  click('Close');
  stroke(surface);
  menu('Time-lapse');
  vi.mocked(exportVideo).mockRejectedValueOnce(new Error('encoder'));
  click('30 seconds');
  await act(async ()=>click('Export video'));
  expect(screen.getByRole('alert')).toHaveTextContent('Could not export video');
  expect(vi.mocked(exportVideo).mock.lastCall?.[0]).toHaveLength(2);
  expect(vi.mocked(exportVideo).mock.lastCall?.[1]).toMatchObject({durationMs:30000});
  click('Real time');
  await act(async ()=>click('Try again'));
  expect(vi.mocked(exportVideo).mock.lastCall?.[1]).toMatchObject({realTime:true});
  expect(screen.queryByRole('alert')).toBeNull();
});

it.each(['Straight ruler','Curved ruler','French curve','Ellipse','One-point perspective',
  'Two-point perspective','Three-point perspective','Fisheye perspective'])('draws with %s and switches it off',name=>{
  const {surface,save}=mount();
  const choose=()=>{
    click('Guides');
    fireEvent.click(scope().getByRole('menuitem',{name}));
  };
  choose();
  stroke(surface);
  expect(save).toHaveBeenCalledOnce();
  choose();
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('toggles symmetrical strokes',()=>{
  const {surface,save}=mount();
  click('Guides');
  fireEvent.click(scope().getByRole('menuitem',{name:'Symmetry'}));
  click('Both');
  stroke(surface);
  expect(save.mock.lastCall?.[0].frames[0].layers[0].marks.length).toBeGreaterThan(1);
  click('Both');
  fireEvent.keyDown(window,{key:'Escape'});
});
