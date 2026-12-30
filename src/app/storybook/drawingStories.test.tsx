import { composeStories } from '@storybook/react-vite';
import { clearAllMocks, userEvent, within } from 'storybook/test';
import { afterAll, beforeAll, beforeEach, it, vi } from 'vitest';
import { setupCanvas } from '@/app/canvas.fixture';

// jsdom has no rasteriser. The engine's own tests cover painting, and these check behaviour.
vi.mock('@dopamindlabs/writer-paper/drawing/stage', () => import('@/editor/canvas/stage.fixture'));
vi.mock('@dopamindlabs/writer-paper/drawing/export', () => ({
  renderDrawing: vi.fn(() => document.createElement('canvas')),
}));

setupCanvas();
beforeAll(() => {
  Object.assign(HTMLDialogElement.prototype, {
    show(this: HTMLDialogElement) { this.open = true; },
    showModal(this: HTMLDialogElement) { this.open = true; },
    close(this: HTMLDialogElement) { this.open = false; },
  });
  Object.assign(HTMLElement.prototype, { setPointerCapture: vi.fn() });
  Object.assign(document, { fonts: { check: () => false, load: () => Promise.resolve([]) } });
});
beforeEach(() => { clearAllMocks(); });
afterAll(() => {
  vi.unstubAllGlobals();
  for (const name of ['show', 'showModal', 'close']) Reflect.deleteProperty(HTMLDialogElement.prototype, name);
  Reflect.deleteProperty(HTMLElement.prototype, 'setPointerCapture');
  Reflect.deleteProperty(document, 'fonts');
});

type StoryModule = Parameters<typeof composeStories>[0] & Record<string, { play?: unknown }>;
const files = import.meta.glob<StoryModule>([
  '@/features/**/*.stories.tsx',
  '@/shared/components/controls/*.stories.tsx',
], { eager: true });

for (const [path, file] of Object.entries(files)) {
  for (const [name, story] of Object.entries(composeStories(file))) {
    if (!file[name]?.play) continue;
    it(`${path} – ${name}`, async () => {
      const canvasElement = document.body.appendChild(document.createElement('div'));
      try {
        await (story as { run: (context: object) => Promise<void> }).run({
          canvasElement, canvas: within(canvasElement), userEvent: userEvent.setup(),
        });
      } finally {
        canvasElement.remove();
      }
    });
  }
}
