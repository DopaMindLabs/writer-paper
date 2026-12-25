import { afterEach, beforeEach, vi } from 'vitest';
import { createPaper, type PaperController, type PaperOptions, type Stroke } from '@dopamindlabs/writer-paper';
import { defaultBrushes } from '@dopamindlabs/writer-paper/brushes';

export const mark: Stroke = {
  id: 'a',
  brush: 'pen',
  style: defaultBrushes.pen,
  order: 0,
  points: [
    { x: 0, y: 0 },
    { x: 30, y: 0 },
  ],
};
export const initial = { x: 0, y: 0, zoom: 1 };
export const frame = () => vi.advanceTimersToNextFrame();

const controllers = new Set<PaperController>();

// jsdom supplies DOM events and a canvas element but no rasteriser or layout.
// Exercise the actual controller, transforms, path generation and input bindings.
export function setupSurface() {
  const draw = {
    beginPath: vi.fn(),
    fill: vi.fn(),
    closePath: vi.fn(),
    resetTransform: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    clearRect: vi.fn(),
    setLineDash: vi.fn(),
    scale: vi.fn(),
    translate: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
  };
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame'] });
    vi.stubGlobal(
      'Path2D',
      class {
        constructor(readonly path: string) {}
      },
    );
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
      this: HTMLCanvasElement,
    ) {
      return { canvas: this, ...draw } as unknown as CanvasRenderingContext2D;
    });
  });
  afterEach(() => {
    for (const controller of controllers) controller.destroy();
    controllers.clear();
    document.body.replaceChildren();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  return draw;
}

export function mount(options: Partial<PaperOptions> = {}) {
  const container = document.body.appendChild(document.createElement('div'));
  const api = createPaper({ container, label: 'Sketch', ...options });
  controllers.add(api);
  const root = container.querySelector('div');
  if (!root) throw new Error('Missing Paper surface');
  const capture = new Set<number>();
  Object.assign(root, {
    setPointerCapture: (id: number) => capture.add(id),
    hasPointerCapture: (id: number) => capture.has(id),
    releasePointerCapture: (id: number) => capture.delete(id),
  });
  Object.defineProperties(root, { clientWidth: { value: 400 }, clientHeight: { value: 300 } });
  vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 300));
  window.dispatchEvent(new Event('resize'));
  const pointer = (...args: [string, number, number, PointerEventInit?]) => {
    const [kind, x, y, init = {}] = args;
    const event = new PointerEvent('pointer' + kind, {
      pointerId: 1,
      pointerType: 'mouse',
      clientX: x + 200,
      clientY: y + 150,
      cancelable: true,
      ...init,
    });
    root.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const key = (key: string, other: KeyboardEventInit = {}, type = 'keydown') =>
    !root.dispatchEvent(new KeyboardEvent(type, { key, cancelable: true, ...other }));
  const wheel = (opts: WheelEventInit) =>
    root.dispatchEvent(new WheelEvent('wheel', { clientX: 200, clientY: 150, ...opts }));
  return { container, root, api, pointer, key, wheel, capture };
}
