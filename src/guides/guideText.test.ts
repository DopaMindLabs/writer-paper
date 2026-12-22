import { readdirSync } from 'node:fs';
import { guideText, screenStories } from './guideText';
import designGuide from './design-guide.md?raw';
import functionalSpec from './functional-spec.md?raw';

const screens = readdirSync('src/screens/html').filter((file) => file.endsWith('.html')).map((file) => file.slice(0, -5));

describe('Guides', () => {
  it('sends every screen link to its story', () => {
    expect([...screenStories.keys()].sort()).toEqual(screens.sort());
    expect(guideText('[G](../screens/html/g-layers.html)')).toBe('[G](?path=/story/screens-layers-and-elements--layers)');
    expect(guideText(`${functionalSpec}${designGuide}`)).not.toMatch(/\.html\)|\.md\)/);
  });

  it('names every screen in the functional spec', () => {
    expect(screens.filter((screen) => !functionalSpec.includes(`/${screen}.html`))).toEqual([]);
  });

  it('leaves unknown links alone', () => {
    const text = '[Old](../screens/html/gone.html) and [Lucide](https://lucide.dev/icons)';
    expect(guideText(text)).toBe(text);
  });
});
