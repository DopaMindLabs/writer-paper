import { createContext } from 'react';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { standardTools } from '@/editor/tools';
import { preferenceSchema, type PaperPreferences } from '@/features/settings/data/preferences';

export type { PaperPreferences };

export type SettingsStore = Pick<Storage,'getItem'|'setItem'>;
const browser:SettingsStore = {
  getItem:key => localStorage.getItem(key),
  setItem:(key,value) => localStorage.setItem(key,value),
};
export const SettingsStorage = createContext<SettingsStore>(browser);
const key = 'paper.preferences';
export const preferences = (store:SettingsStore = browser):PaperPreferences => {
  try {
    const raw = store.getItem(key);
    if (raw) {
      const value: unknown = JSON.parse(raw);
      return preferenceSchema.parse(value);
    }
  } catch { /* Corrupt or unavailable settings must not prevent drawing. */ }
  return {paper:newCanvas().paper,layout:'Standard',hand:'Right',penOnly:false,brushOutline:false,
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
