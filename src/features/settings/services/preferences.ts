import { createContext } from 'react';
import { newCanvas, starter, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { standardTools } from '@/editor/tools';
import { starterNames, type StarterName } from '@/features/templates/data';
import { preferenceSchema, type PaperPreferences } from '@/features/settings/data/preferences';

export type { PaperPreferences };

export type SettingsStore = Pick<Storage,'getItem'|'setItem'>;
const browser:SettingsStore = {
  getItem:key => localStorage.getItem(key),
  setItem:(key,value) => localStorage.setItem(key,value),
};
export const SettingsStorage = createContext<SettingsStore>(browser);
const key = 'paper.preferences';
const previous = 'paper.starter';
export const preferences = (store:SettingsStore = browser):PaperPreferences => {
  try {
    const raw = store.getItem(key);
    if (raw) {
      const value: unknown = JSON.parse(raw);
      return preferenceSchema.parse(value);
    }
  } catch { /* Corrupt or unavailable settings must not prevent drawing. */ }
  return {paper:newCanvas().paper,opensWith:'Last one used',layout:'Standard',hand:'Right',penOnly:false,brushOutline:false,
    tools:standardTools,hideWhileDrawing:false,gestures:{
      'Two-finger tap':'Undo','Three-finger tap':'Redo','Touch and hold':'Quick menu',
      'Pen double tap':'Eraser','Pen button':'Quick menu',
    }};
};
export const storePreferences = (value:PaperPreferences,store:SettingsStore = browser) => {
  try { store.setItem(key,JSON.stringify(value)); }
  catch { return false; }
  return true;
};
export const rememberStarter = (name:StarterName,store:SettingsStore = browser) => {
  try { store.setItem(previous,name); } catch { /* Optional when storage is disabled. */ }
};
const kinds = { Squiggle:'squiggle',Blot:'blot','Other half':'half',Circles:'circles' } as const;
export const addStarter = (doc:DrawingDocument,name:StarterName) => {
  if (name !== 'Blank') doc.frames[0].layers.unshift(starter(kinds[name],{x:doc.width,y:doc.height},Date.now()%1000));
};
export const openCanvas = (doc:DrawingDocument,prefs:PaperPreferences,store:SettingsStore = browser) => {
  let name:string = prefs.opensWith;
  if (name === 'Last one used') {
    try { name = store.getItem(previous) ?? 'Blank'; } catch { return doc; }
  }
  const choice = starterNames.find(item => item === name);
  if (choice) addStarter(doc,choice);
  return doc;
};
