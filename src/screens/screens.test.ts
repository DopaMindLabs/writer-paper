import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { showPart, type ScreenProps } from './screen.fixture';

interface StoryFile { [name: string]: { name?: string; args?: ScreenProps } }
const files = import.meta.glob<StoryFile>('./**/*.stories.tsx', { eager: true });
const stories = Object.values(files).flatMap((file) => (
  Object.values(file).flatMap(({ args }) => (args ? [args] : []))
));
const folder = join(import.meta.dirname, 'html');
const screens = readdirSync(folder).filter((name) => name.endsWith('.html')).map((name) => name.replace('.html', ''));
const read = (screen: string) => new DOMParser().parseFromString(readFileSync(join(folder, `${screen}.html`), 'utf8'), 'text/html');

describe('screens in Storybook', () => {
  it('shows every screen once in full', () => {
    const shown = Object.entries(files).filter(([path]) => !path.includes('/parts/'))
      .flatMap(([, file]) => Object.values(file).flatMap(({ args }) => args?.screen ?? []));
    expect(shown.toSorted()).toEqual(screens.toSorted());
  });

  it.each(screens)('%s has every picture, link and icon it names', (screen) => {
    const page = read(screen);
    const icons = [...page.querySelectorAll('use')].map((use) => use.getAttribute('href') ?? '');
    const targets = [...page.querySelectorAll('[src], link[href], a[href]')]
      .map((node) => node.getAttribute('src') ?? node.getAttribute('href') ?? '');
    expect(icons.filter((id) => !page.querySelector(id))).toEqual([]);
    expect(targets.filter((path) => !path.startsWith('#') && !existsSync(join(folder, path)))).toEqual([]);
    expect(page.querySelector('script')).toBeNull();
  });

  it.each(stories.flatMap(({ screen, part }) => (part ? [[screen, part]] : [])))('finds %s %s', (screen, part) => {
    const page = read(screen);
    showPart(page, part);
    const shown = [...page.querySelectorAll<HTMLElement>('.tk > *')];
    expect(shown.map(({ style }) => style.position)).toEqual(['relative']);
  });

  it('leaves the screen alone when a part is missing', () => {
    const page = read('g-layers');
    const before = page.body.innerHTML;
    showPart(page, '.missing');
    expect(page.body.innerHTML).toBe(before);
  });
});
