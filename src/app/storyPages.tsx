import { createDocument } from '@dopamindlabs/writer-paper/core';
import { App } from './App';
import { landscape } from './example';
import type { Page } from './pages';
import './app.css';

export const study: Page = { id: 'study', title: 'Alpine study', modified: 1, paper: landscape() };
export const notes: Page = { id: 'notes', title: 'Field notes', modified: 2, paper: createDocument('ruled') };

// App owns its current page list. Never open IndexedDB from a story.
export function StoryPages({ initial = [study, notes], fail = false }: {initial?: Page[]; fail?: boolean}) {
  return <App initial={initial} store={{
    read: async () => initial,
    save: async () => {
      if (fail) throw new Error('Simulated storage error');
    },
    remove: async () => undefined,
  }}/>;
}

export const studio = { layout: 'fullscreen', controls: { disable: true } };
