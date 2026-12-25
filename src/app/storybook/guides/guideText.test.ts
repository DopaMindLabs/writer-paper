import { guideText } from './guideText';

describe('Guide navigation', () => {
  it('opens the matching screen story and guide from Markdown links', () => {
    const links = '[Layers](../screens/html/g-layers.html) and [Design](./design-guide.md)';
    expect(guideText(links)).toBe(
      '[Layers](?path=/story/screens-layers-and-elements--layers) and [Design](?path=/docs/guides-design-guide--docs)',
    );
  });

  it('leaves unknown and external links alone', () => {
    const text = '[Old](../screens/html/gone.html) and [Lucide](https://lucide.dev/icons)';
    expect(guideText(text)).toBe(text);
  });
});
