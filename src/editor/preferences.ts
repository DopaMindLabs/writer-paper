import { createContext } from 'react';
import { z } from 'zod';
import { newCanvas, starter, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { allTools, standardTools, starterNames, type StarterName, type ToolId } from './tools';

export const openings = ['Nothing','Last one used','Squiggle','Blot','Other half'] as const;
export const gestures = ['Pen button','Pen double tap','Touch and hold','Two-finger tap','Three-finger tap'] as const;
export const gestureActions = ['Nothing','Pick colour','Quick menu','Undo','Redo','Eraser'] as const;

const schema = z.object({
  paper:z.object({
    style:z.enum(['blank','dots','grid','ruled']),spacing:z.number().positive(),strength:z.number().min(0).max(1),
    colour:z.string().regex(/^#[0-9a-f]{6}$/i),scale:z.boolean(),snap:z.boolean(),includeInExport:z.boolean(),
  }),
  opensWith:z.enum(openings),hand:z.enum(['Left','Right']),penOnly:z.boolean(),brushOutline:z.boolean(),
  tools:z.array(z.enum(Object.keys(allTools) as ToolId[])).min(1),hideWhileDrawing:z.boolean(),
  gestures:z.record(z.enum(gestures),z.enum(gestureActions)),
});
export type PaperPreferences = Omit<z.infer<typeof schema>,'tools'> & {tools:readonly ToolId[]};
type SettingsStore = Pick<Storage,'getItem'|'setItem'>;
const browser:SettingsStore = {
  getItem:key => localStorage.getItem(key),
  setItem:(key,value) => localStorage.setItem(key,value),
};
export const SettingsStorage = createContext<SettingsStore>(browser);
const key = 'paper.preferences';
const previous = 'paper.starter';
export function preferences(store:SettingsStore = browser):PaperPreferences {
  try {
    const raw = store.getItem(key);
    if (raw) return schema.parse(JSON.parse(raw));
  } catch { /* An older schema or storage disabled. Use defaults for this session. */ }
  return {paper:newCanvas().paper,opensWith:'Last one used',hand:'Right',penOnly:false,brushOutline:false,
    tools:standardTools,hideWhileDrawing:false,gestures:{
      'Two-finger tap':'Undo','Three-finger tap':'Redo','Touch and hold':'Quick menu',
      'Pen double tap':'Eraser','Pen button':'Quick menu',
    }};
}
export function storePreferences(value:PaperPreferences,store:SettingsStore = browser) {
  try { store.setItem(key,JSON.stringify(value)); }
  catch { return false; }
  return true;
}
export function rememberStarter(name:StarterName,store:SettingsStore = browser) {
  try { store.setItem(previous,name); } catch { /* Optional when storage is disabled. */ }
}
const kinds = { Squiggle:'squiggle',Blot:'blot','Other half':'half',Circles:'circles' } as const;
export function addStarter(doc:DrawingDocument,name:StarterName) {
  if (name !== 'Blank') doc.frames[0].layers.unshift(starter(kinds[name],{x:doc.width,y:doc.height},Date.now()%1000));
}
export function openCanvas(doc:DrawingDocument,prefs:PaperPreferences,store:SettingsStore = browser) {
  let name:string = prefs.opensWith;
  if (name === 'Last one used') {
    try { name = store.getItem(previous) ?? 'Blank'; } catch { return doc; }
  }
  const choice = starterNames.find(item => item === name);
  if (choice) addStarter(doc,choice);
  return doc;
}
