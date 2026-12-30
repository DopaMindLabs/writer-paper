import { afterEach, beforeEach, vi } from 'vitest';

export const frame = () => vi.advanceTimersToNextFrame();

/** jsdom has no 2D canvas or ResizeObserver, and its animation frames depend on the clock. */
export const setupCanvas = () => {
  const context = { drawImage: vi.fn() };
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame'] });
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      disconnect() {}
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => context as unknown as CanvasRenderingContext2D);
  });
  afterEach(() => {
    document.body.replaceChildren();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  return context;
};
