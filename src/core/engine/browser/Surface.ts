import { check, PaperError } from '../core/document.js';
import { extent } from '../core/geometry.js';
import type { InkStore } from '../core/InkStore.js';
import type { Point, Stroke, Guide } from '../core/index.js';
import type { PaperState, Viewport, DisplayPalette } from './types.js';
import { guides, paint } from './ink.js';

export type Preview =
  | { kind: 'ink'; stroke: Omit<Stroke, 'points'> & { points: Point[] } }
  | { kind: 'lasso'; points: Point[] }
  | { kind: 'erase'; ids: Set<string> }
  | { kind: 'move'; ids: Set<string>; dx: number; dy: number };

export const viewport = (v: Viewport | null | undefined): Viewport => {
  check(
    v && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.zoom) && v.zoom > 0,
    'INVALID_OPTION',
    'Expected a finite viewport with positive zoom',
  );
  return Object.freeze({ x: v.x, y: v.y, zoom: v.zoom });
};
const clampZoom = (n: number) => Math.max(1e-8, Math.min(256, n));
export const anchorZoom = (v: Viewport, p: Point, ratio: number) => {
  const zoom = clampZoom(v.zoom * ratio);
  return { x: p.x + ((v.x - p.x) * v.zoom) / zoom, y: p.y + ((v.y - p.y) * v.zoom) / zoom, zoom };
};
const palettes = {
  light: ['#fffefa', '#d6dbe0', '#0868be'],
  dark: ['#202221', '#454a49', '#9adaff'],
  'hc-light': ['#ffffff', '#949494', '#003b9f'],
  'hc-dark': ['#000000', '#888888', '#ffed68'],
};
export const isTheme = (value: unknown): value is PaperState['theme'] =>
  typeof value === 'string' && Object.hasOwn(palettes, value);

const canvas = (parent: HTMLElement) => {
  const element = parent.ownerDocument.createElement('canvas');
  element.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  parent.appendChild(element);
  const ctx = element.getContext('2d');
  check(ctx, 'RENDER_FAILED', 'Canvas unavailable');
  return ctx;
};

interface SurfaceOptions {
  container: HTMLElement;
  label: string;
  initial?: Viewport;
  getStore: () => InkStore;
  getState: () => PaperState;
  onError: (err: PaperError) => void;
}

export class Surface {
  readonly root: HTMLDivElement;
  readonly base: CanvasRenderingContext2D;
  readonly live: CanvasRenderingContext2D;
  private observer: ResizeObserver;
  private width = 1;
  private height = 1;
  private ratio = 1;
  private dirty = true;
  private frame = 0;
  preview?: Preview;
  view: Viewport;
  palette?: DisplayPalette;
  constructor(private readonly options: SurfaceOptions) {
    const { container, label, initial } = options;
    const root = (this.root = container.ownerDocument.createElement('div'));
    root.style.cssText =
      'position:relative;width:100%;height:100%;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;outline-offset:-3px;isolation:isolate';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', label);
    root.tabIndex = 0;
    this.base = canvas(root);
    this.live = canvas(root);
    container.appendChild(root);
    this.resize();
    this.view = initial ?? this.fit();
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(root);
    window.addEventListener('resize', this.resize);
    this.request();
  }
  private resize = () => {
    this.width = this.root.clientWidth || 1;
    this.height = this.root.clientHeight || 1;
    this.ratio = Math.min(
      window.devicePixelRatio || 1,
      8192 / Math.max(this.width, this.height),
      Math.sqrt(16_000_000 / (this.width * this.height)),
    );
    for (const ctx of [this.base, this.live]) {
      ctx.canvas.width = Math.max(1, Math.round(this.width * this.ratio));
      ctx.canvas.height = Math.max(1, Math.round(this.height * this.ratio));
    }
    this.request();
  };
  fit(store = this.options.getStore()): Viewport {
    const { strokes } = store.snapshot();
    if (!strokes.length) return viewport({ x: 0, y: 0, zoom: 1 });
    const b = extent(strokes);
    const zoom = Math.min(
      2,
      (this.width * 0.45) / (b.maxX / 2 - b.minX / 2),
      (this.height * 0.45) / (b.maxY / 2 - b.minY / 2),
    );
    return viewport({ x: b.minX / 2 + b.maxX / 2, y: b.minY / 2 + b.maxY / 2, zoom });
  }
  local(p: { clientX: number; clientY: number }) {
    const r = this.root.getBoundingClientRect();
    return {
      x: ((p.clientX - r.left) * this.width) / (r.width || 1),
      y: ((p.clientY - r.top) * this.height) / (r.height || 1),
    };
  }
  world(p: Point, view = this.view) {
    return {
      x: view.x + (p.x - this.width / 2) / view.zoom,
      y: view.y + (p.y - this.height / 2) / view.zoom,
    };
  }
  request(redraw = true) {
    this.dirty ||= redraw;
    if (!this.frame)
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        try {
          this.render();
        } catch {
          this.options.onError(new PaperError('RENDER_FAILED', 'Could not display drawing'));
        }
      });
  }
  clearPreview() {
    const redraw = this.preview?.kind === 'move' || this.preview?.kind === 'erase';
    this.preview = undefined;
    this.request(redraw);
  }
  private prepare(ctx: CanvasRenderingContext2D) {
    ctx.resetTransform();
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.scale(this.ratio, this.ratio);
    ctx.translate(this.width / 2, this.height / 2);
    ctx.scale(this.view.zoom, this.view.zoom);
    ctx.translate(-this.view.x, -this.view.y);
  }
  private drawBase(guide: Guide, dark: boolean, rule: string) {
    const ctx = this.base;
    this.prepare(ctx);
    const a = this.world({ x: 0, y: 0 }),
      b = this.world({ x: this.width, y: this.height });
    const area = { minX: a.x, minY: a.y, maxX: b.x, maxY: b.y };
    guides(ctx, area, { scale: this.view.zoom, mode: guide, color: rule });
    const preview = this.preview;
    for (const s of this.options.getStore().search(area)) {
      if ((preview?.kind === 'erase' || preview?.kind === 'move') && preview.ids.has(s.id))
        continue;
      paint(ctx, s, { dark, colors: this.palette?.colors });
    }
    this.dirty = false;
  }
  private render() {
    const state = this.options.getState();
    const [paper, rule, accent] = this.palette
      ? [this.palette.paper, this.palette.rule, this.palette.accent]
      : palettes[state.theme];
    const dark = state.theme.endsWith('dark');
    this.root.style.backgroundColor = paper;
    this.root.style.cursor = state.readOnly || state.tool === 'hand' ? 'grab' : 'crosshair';
    if (this.dirty) this.drawBase(state.guide, dark, rule);
    this.drawOverlay({ paper, accent, dark });
  }
  private drawOverlay({ paper, accent, dark }: { paper: string; accent: string; dark: boolean }) {
    const state = this.options.getState();
    const ctx = this.live,
      preview = this.preview;
    this.prepare(ctx);
    const unit = 1 / this.view.zoom;
    ctx.lineWidth = 1.5 * unit;
    ctx.strokeStyle = accent;
    ctx.setLineDash([5 * unit, 4 * unit]);
    const selected = this.options.getStore().pick(state.selection);
    if (preview?.kind === 'move') {
      ctx.translate(preview.dx, preview.dy);
      for (const s of selected) paint(ctx, s, { dark, colors: this.palette?.colors });
    }
    if (selected.length) this.drawSelection(selected, paper, unit);
    if (preview?.kind === 'ink') paint(ctx, preview.stroke, { dark, colors: this.palette?.colors });
    if (preview?.kind === 'lasso') {
      ctx.beginPath();
      for (const p of preview.points) ctx.lineTo(p.x, p.y);
      ctx.closePath();
      ctx.fillStyle = accent + '12';
      ctx.fill();
      ctx.stroke();
    }
  }
  private drawSelection(selected: Stroke[], paper: string, unit: number) {
    const ctx = this.live;

    const b = extent(selected),
      p = 4 * unit;
    ctx.save();
    ctx.setLineDash([]);
    ctx.lineWidth = unit;
    ctx.fillStyle = paper;
    ctx.strokeRect(b.minX - p, b.minY - p, b.maxX - b.minX + 2 * p, b.maxY - b.minY + 2 * p);
    for (const x of [b.minX - p, b.maxX + p])
      for (const y of [b.minY - p, b.maxY + p]) {
        ctx.fillRect(x - p, y - p, 2 * p, 2 * p);
        ctx.strokeRect(x - p, y - p, 2 * p, 2 * p);
      }
    ctx.restore();
  }
  destroy() {
    this.observer.disconnect();
    window.removeEventListener('resize', this.resize);
    cancelAnimationFrame(this.frame);
    this.root.remove();
  }
}
