import { composeStories } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// jsdom has no rasteriser. The engine's own tests cover painting, and these check behaviour.
vi.mock('@dopamindlabs/writer-paper/drawing/export', () => ({
  renderDrawing: vi.fn(() => document.createElement('canvas')),
}));

const context = {
  resetTransform: vi.fn(), translate: vi.fn(), drawImage: vi.fn(), beginPath: vi.fn(), lineTo: vi.fn(), stroke: vi.fn(), clearRect: vi.fn(),
};
beforeAll(() => {
  vi.stubGlobal('ResizeObserver',class {observe() {} disconnect() {}});
  Object.assign(HTMLDialogElement.prototype, {
    show(this: HTMLDialogElement) { this.open = true; },
    showModal(this: HTMLDialogElement) { this.open = true; },
    close(this: HTMLDialogElement) { this.open = false; },
  });
  Object.assign(HTMLElement.prototype, { setPointerCapture: vi.fn() });
  Object.assign(document, { fonts: { check: () => false, load: () => Promise.resolve([]) } });
});
afterAll(() => {
  vi.unstubAllGlobals();
  for (const name of ['show', 'showModal', 'close']) Reflect.deleteProperty(HTMLDialogElement.prototype, name);
  Reflect.deleteProperty(HTMLElement.prototype, 'setPointerCapture');
  Reflect.deleteProperty(document, 'fonts');
});
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as GPUCanvasContext);
});

const files = import.meta.glob<Parameters<typeof composeStories>[0]>('./**/*.stories.tsx', { eager: true });

describe.each(Object.entries(files))('%s', (_, file) => {
  it.each(Object.entries(composeStories(file)))('%s', async (_name, story) => {
    const canvasElement = document.body.appendChild(document.createElement('div'));
    await (story as { run: (context: object) => Promise<void> }).run({
      canvasElement, canvas: within(canvasElement), userEvent: userEvent.setup(),
    });
    expect(canvasElement).not.toBeEmptyDOMElement();
    canvasElement.remove();
  });
});
