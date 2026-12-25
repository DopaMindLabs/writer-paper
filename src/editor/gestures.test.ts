import { expect, it, vi } from 'vitest';
import { makeLayer, newCanvas, validateDrawing } from '@dopamindlabs/writer-paper/drawing';
import { box, changeOption, defaults, draw, revise, selection } from './gestures';
import { addStarter, openCanvas, preferences, rememberStarter, storePreferences } from '@/features/settings/services';

const points = [{x:40,y:40,pressure:0.6},{x:70,y:60,pressure:0.8},{x:90,y:90,pressure:0.6}];
function setup() {
  const doc = newCanvas();
  const layer = doc.frames[0].layers[0];
  const settings = defaults();
  function mark(tool:typeof settings.tool) {
    settings.tool = tool;
    draw(layer,{points,seed:1},{settings,paper:doc.paper});
  }
  return {doc,layer,settings,mark};
}

it('draws text, brush outlines and precise shapes with the toggled options', () => {
  const {doc,layer,settings,mark} = setup();
  mark('text');
  expect(layer.marks).toHaveLength(0);
  settings.text = 'Map';
  for (const name of ['Bold','Underline','Italic','Italic']) settings.mode=changeOption(settings,'text',name);
  mark('text');
  expect(layer.marks[0]).toMatchObject({body:'Map',bold:true,italic:false,underline:true});
  for (const name of ['Rectangle','Keep square','Fill inside']) settings.mode=changeOption(settings,'shapes',name);
  mark('shapes');
  expect(layer.marks[1]).toMatchObject({kind:'rectangle',fill:settings.ink.colour});
  settings.mode=changeOption(settings,'shapes','Draw with current brush');
  mark('shapes');
  expect(layer.marks.length).toBeGreaterThan(2);
  expect(validateDrawing(doc)).toEqual(doc);
});

it('rejects unknown shape and annotation options without changing the layer', () => {
  const {layer, settings, mark} = setup();
  settings.mode.shapes = ['Unknown'];
  settings.mode.annotate = ['constructor'];
  expect(() => mark('shapes')).toThrow('Unknown drawing option');
  expect(() => mark('annotate')).toThrow('Unknown drawing option');
  expect(layer.marks).toHaveLength(0);
});

it('creates flat and gradient fills and both typed and freehand annotations', () => {
  const {layer,doc,settings,mark} = setup();
  for (const name of ['Flat colour','Round gradient','Straight gradient']) {
    settings.mode=changeOption(settings,'fill',name);
    mark('fill');
  }
  for (const name of ['Box','Arrow','Scale bar','Draw around','Number','Highlight','Label']) {
    settings.mode=changeOption(settings,'annotate',name);
    mark('annotate');
  }
  expect(layer.marks.length).toBeGreaterThanOrEqual(10);
  expect(validateDrawing(doc)).toEqual(doc);
});

it('applies stroke settings and can remove a whole stroke without adding an eraser mark', () => {
  const {layer,settings,mark} = setup();
  settings.stroke={mode:'steady',steadiness:60,snapAngles:true};
  mark('brush');
  expect(layer.marks[0]).toMatchObject({brush:{steadiness:0.6}});
  settings.mode.eraser=['Whole strokes'];
  mark('eraser');
  expect(layer.marks).toHaveLength(0);
  for (const name of ['Soft edge','Hard edge']) {
    settings.mode.eraser=[name];
    mark('eraser');
  }
  expect(layer.marks).toMatchObject([{brush:{hardness:0}},{brush:{hardness:1}}]);
});

it('selects by shape, lasso and colour, supports subtraction, and applies transforms', () => {
  const {layer,doc,settings,mark} = setup();
  mark('brush');
  const corners = [[0,0],[150,0],[150,150],[0,150]].map(([x,y]) => ({x,y,pressure:0.5}));
  expect(selection(layer,corners,{settings,ids:[]})).toEqual([0]);
  for (const name of ['Similar colour','Rectangle','Ellipse']) {
    settings.mode=changeOption(settings,'select',name);
    expect(selection(layer,[corners[0],corners[2]],{settings,ids:[]})).toEqual([0]);
  }
  settings.mode=changeOption(settings,'select','Take from selection');
  expect(selection(layer,[corners[0],corners[2]],{settings,ids:[0]})).toEqual([]);
  settings.mode=changeOption(settings,'select','Take from selection');
  expect(settings.mode.select).toEqual(['Ellipse']);
  const before = box(layer.marks);
  for (const action of ['Flip across','Flip down','Resize']) revise(doc,layer,{ids:[0],action});
  expect(box(layer.marks).w).toBeGreaterThan(before.w);
  revise(doc,layer,{ids:[0],action:'Crop canvas to this'});
  expect(doc.width).toBeLessThan(150);
  for (const action of ['Duplicate','Cut','Delete']) revise(doc,layer,{ids:[0],action});
  expect(layer.marks).toHaveLength(0);
});

it('remembers paper, custom controls and the last starter, even when changing canvases', () => {
  localStorage.clear();
  const prefs = preferences();
  prefs.hand = 'Left';
  prefs.paper.style = 'dots';
  expect(storePreferences(prefs)).toBe(true);
  expect(preferences()).toEqual(prefs);
  rememberStarter('Squiggle');
  const doc = openCanvas(newCanvas(),prefs);
  expect(doc.frames[0].layers[1]).toEqual(makeLayer('Ink'));
  addStarter(doc,'Blank');
  expect(doc.frames[0].layers).toHaveLength(2);
  prefs.opensWith='Nothing';
  expect(openCanvas(newCanvas(),prefs).frames[0].layers).toHaveLength(1);
  localStorage.setItem('paper.preferences','bad');
  expect(preferences().hand).toBe('Right');
  localStorage.clear();
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(() => { throw new Error('full'); });
  expect(storePreferences(prefs)).toBe(false);
  rememberStarter('Blank');
  vi.restoreAllMocks();
});
