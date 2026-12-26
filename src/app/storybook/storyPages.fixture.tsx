import { useState } from 'react';
import { SettingsStorage } from '@/features/settings/services';
import { createDocument } from '@dopamindlabs/writer-paper/core';
import { App } from '@/app/App';
import { landscape } from '@/features/templates/data';
import type { Page } from '@/core/storage/pages';
import '@/app/styles/app.css';

export const study: Page = { id: 'study', title: 'Alpine study', modified: 1, paper: landscape() };
export const notes: Page = { id: 'notes', title: 'Field notes', modified: 2, paper: createDocument('ruled') };

// App owns its current page list. Never open IndexedDB from a story.
export function StoryPages({ initial = [study, notes], fail = false }: {initial?: Page[]; fail?: boolean}) {
  const [memory] = useState(() => new Map<string,string>());
  return <SettingsStorage value={{getItem:key => memory.get(key) ?? null,setItem:(key,value) => memory.set(key,value)}}>
    <App initial={initial} store={{
      batch:async () => undefined,
      read: async () => initial,
      save: async () => {
        if (fail) throw new Error('Simulated storage error');
      },
      remove: async () => undefined,
    }}/>
  </SettingsStorage>;
}

export const studio = { layout: 'fullscreen', controls: { disable: true } };
