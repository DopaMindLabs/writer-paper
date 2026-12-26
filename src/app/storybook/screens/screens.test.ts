import { describe, expect, it } from 'vitest';
import { showPart } from './screen.fixture';

const screen = () => new DOMParser().parseFromString(
  '<main class="tk"><button>Brush</button><button>Ink</button><a href="/help">Help</a></main>',
  'text/html',
);

describe('Storybook screen previews', () => {
  it('shows only the requested controls, in the order they appear on the screen', () => {
    const page = screen();
    showPart(page, 'button');
    expect(page.body.textContent).toBe('BrushInk');
    expect(page.links).toHaveLength(0);
  });

  it('keeps links in an isolated preview from navigating away', () => {
    const page = screen();
    showPart(page, 'a');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    page.links[0].dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
  });

  it('keeps the full screen visible when the requested control is missing', () => {
    const page = screen();
    showPart(page, 'input');
    expect(page.body.textContent).toBe('BrushInkHelp');
    expect(page.links).toHaveLength(1);
  });
});
