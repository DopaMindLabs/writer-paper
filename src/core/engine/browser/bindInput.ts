import { PaperError } from '../core/document.js';
import { bounds, extent, inLasso, touches } from '../core/geometry.js';
import type { Point, Stroke, ChangeSet, Tool } from '../core/index.js';
import type { InkStore } from '../core/InkStore.js';
import type { PaperController, Viewport } from './types.js';
import { anchorZoom, type Surface } from './Surface.js';

interface Active {
  id: number;
  type: string;
  origin: Point;
  last: Point;
  startView: Viewport;
  pan: boolean;
}
interface Contact {
  type: string;
  position: Point;
}
const span = (a: Point, b: Point) => Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const inkId = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('');
};

interface InputOptions {
  surface: Surface;
  api: PaperController;
  store: () => InkStore;
  edit: (c: ChangeSet) => void;
  report: (error: PaperError) => void;
}
class PaperInput {
  private readonly down = new Map<number, Contact>();
  private readonly events = new AbortController();
  private active: Active | undefined;
  private pinch: { a: Point; b: Point; view: Viewport } | undefined;
  private space = false;
  private tap: { time: number; view: Viewport; origins: Map<number, Point> } | undefined;

  constructor(private readonly options: InputOptions) {
    this.bindPointers();
    this.bindKeys();
  }
  cancel() {
    this.active = undefined;
    this.tap = undefined;
    this.pinch = undefined;
    this.options.surface.clearPreview();
    const ids = [...this.down.keys()];
    this.down.clear();
    for (const id of ids)
      if (this.options.surface.root.hasPointerCapture(id))
        this.options.surface.root.releasePointerCapture(id);
  }
  private listen<K extends keyof HTMLElementEventMap>(
    name: K,
    handler: (e: HTMLElementEventMap[K]) => void,
  ) {
    this.options.surface.root.addEventListener(
      name,
      (e) => {
        try {
          handler(e);
        } catch (err) {
          this.cancel();
          this.options.report(
            err instanceof PaperError
              ? err
              : new PaperError('INPUT_FAILED', 'Could not process input'),
          );
        }
      },
      { signal: this.events.signal, passive: false },
    );
  }
  private readonly sample = (e: PointerEvent): Point => ({
    ...this.options.surface.world(this.options.surface.local(e)),
    ...(e.pointerType === 'pen' ? { pressure: e.pressure } : {}),
  });
  private readonly erase = (ids: Set<string>, a: Point, b: Point) => {
    const radius = 7 / this.options.surface.view.zoom;
    for (const s of this.options.store().search(bounds([a, b], radius)))
      if (touches(s, [a, b], radius)) ids.add(s.id);
  };
  private readonly start = (e: PointerEvent) => {
    const pen = e.pointerType === 'pen',
      finger = e.pointerType === 'touch';
    if (e.button !== 0 && e.button !== 1 && !(pen && e.button === 5)) return;
    if (pen && this.active?.type !== 'pen') this.cancel();

    this.capture(e, finger);
  };
  private capture(e: PointerEvent, finger: boolean) {
    const penPan =
      finger &&
      this.active?.type === 'pen' &&
      !this.options.api.getState().palmRejection &&
      this.down.size === 1;
    const third = finger && this.isThirdContact();

    if (!third && !penPan && this.rejectContact(finger)) return;
    this.register(e, finger, penPan ? 'pan' : third ? 'third' : 'normal');
  }
  private isThirdContact() {
    return this.down.size === 2 && this.pinch && this.tap;
  }
  private rejectContact(finger: boolean) {
    return (
      this.down.size >= 2 || (this.down.size > 0 && (!finger || this.active?.type !== 'touch'))
    );
  }
  private register(e: PointerEvent, finger: boolean, interaction: 'third' | 'pan' | 'normal') {
    e.preventDefault();
    this.options.surface.root.focus({ preventScroll: true });
    const local = this.options.surface.local(e);
    this.options.surface.root.setPointerCapture(e.pointerId);
    this.down.set(e.pointerId, { type: e.pointerType, position: local });
    if (interaction === 'pan') return;
    if (finger) {
      if (this.down.size === 1)
        this.tap = { time: e.timeStamp, view: this.options.surface.view, origins: new Map() };
      this.tap?.origins.set(e.pointerId, local);
    }
    if (interaction === 'third') return;
    if (this.down.size === 2) {
      this.active = undefined;
      this.options.surface.clearPreview();
      const [a, b] = [...this.down.values()];
      this.pinch = { a: a.position, b: b.position, view: this.options.surface.view };
      return;
    }

    this.begin(e, finger);
  }
  private begin(e: PointerEvent, finger: boolean) {
    const state = this.options.api.getState();
    const tool = e.button === 5 ? 'eraser' : state.tool;
    const p = this.sample(e);
    const pan =
      state.readOnly ||
      this.space ||
      e.button === 1 ||
      tool === 'hand' ||
      (finger && !state.fingerDrawing);
    this.active = {
      id: e.pointerId,
      type: e.pointerType,
      origin: p,
      last: p,
      startView: this.options.surface.view,
      pan,
    };
    if (pan) return;

    this.preview(tool, p);
  }
  private preview(tool: Exclude<Tool, 'hand'>, p: Point) {
    const state = this.options.api.getState();
    if (tool === 'eraser') {
      const ids = new Set<string>();
      this.erase(ids, p, p);
      this.options.surface.preview = { kind: 'erase', ids };
    } else if (tool === 'lasso') {
      const box = extent(this.options.store().pick(state.selection)),
        padding = 5 / this.options.surface.view.zoom;
      if (
        p.x >= box.minX - padding &&
        p.x <= box.maxX + padding &&
        p.y >= box.minY - padding &&
        p.y <= box.maxY + padding
      ) {
        this.options.surface.preview = {
          kind: 'move',
          ids: new Set(state.selection),
          dx: 0,
          dy: 0,
        };
      } else {
        this.options.surface.preview = { kind: 'lasso', points: [p] };
      }
    } else {
      const stroke = {
        id: inkId(),
        order: this.options.store().nextOrder,
        brush: tool,
        style: state.brushes[tool],
        points: [p],
      } satisfies Stroke;
      this.options.surface.preview = { kind: 'ink', stroke };
    }
    this.options.surface.request(tool === 'eraser' || tool === 'lasso');
  }

  private move(e: PointerEvent) {
    const contact = this.down.get(e.pointerId);
    if (!contact) return;
    const previous = contact.position;
    contact.position = this.options.surface.local(e);
    const startPoint = this.tap?.origins.get(e.pointerId);
    if (
      startPoint &&
      Math.hypot(contact.position.x - startPoint.x, contact.position.y - startPoint.y) > 8
    )
      this.tap = undefined;
    if (contact.type === 'touch' && this.active?.type === 'pen') {
      const v = this.options.surface.view;
      this.options.api.setViewport({
        ...v,
        x: v.x + (previous.x - contact.position.x) / v.zoom,
        y: v.y + (previous.y - contact.position.y) / v.zoom,
      });
      return;
    }
    if (this.pinch && this.down.size === 2) {
      const [a, b] = [...this.down.values()].map((item) => item.position);
      const { a: oldA, b: oldB, view } = this.pinch;
      const before = midpoint(oldA, oldB),
        after = midpoint(a, b);
      const v = anchorZoom(
        view,
        this.options.surface.world(before, view),
        span(a, b) / span(oldA, oldB),
      );
      this.options.api.setViewport({
        x: v.x + (before.x - after.x) / v.zoom,
        y: v.y + (before.y - after.y) / v.zoom,
        zoom: v.zoom,
      });
      return;
    }

    this.drag(e, contact);
  }
  private drag(e: PointerEvent, contact: Contact) {
    if (this.active?.id !== e.pointerId) return;
    const { origin, last, startView, pan } = this.active;
    if (pan) {
      const p = this.options.surface.world(contact.position, startView);
      this.options.api.setViewport({
        x: startView.x + origin.x - p.x,
        y: startView.y + origin.y - p.y,
        zoom: startView.zoom,
      });
      return;
    }
    const p = this.sample(e);
    if (p.x === last.x && p.y === last.y) return;
    const preview = this.options.surface.preview;
    if (!preview) return;
    if (preview.kind === 'ink') {
      // Samples belong to this uncommitted preview only. A new stroke object
      // invalidates its cached outline without copying every point per event.
      const points = preview.stroke.points;
      points.push(p);
      preview.stroke = { ...preview.stroke, points };
    }
    if (preview.kind === 'erase') this.erase(preview.ids, last, p);
    if (preview.kind === 'lasso') preview.points.push(p);
    if (preview.kind === 'move') {
      preview.dx = p.x - origin.x;
      preview.dy = p.y - origin.y;
    }
    this.active.last = p;
    this.options.surface.request(preview.kind === 'erase');
  }

  private readonly end = (e: PointerEvent) => {
    if (!this.down.has(e.pointerId)) return;
    this.move(e);
    this.down.delete(e.pointerId);

    if (this.handleTap(e)) return;
    if (this.pinch) {
      this.pinch = undefined;
      return;
    }
    if (this.active?.id !== e.pointerId) return;
    this.active = undefined;

    this.commitPreview();
  };
  private handleTap(e: PointerEvent) {
    if (!this.down.size && this.tap) {
      const gesture = this.tap;
      this.tap = undefined;
      const count = gesture.origins.size;
      if (count >= 2 && e.timeStamp - gesture.time < 320 && !this.options.api.getState().readOnly) {
        this.pinch = undefined;
        this.options.api.setViewport(gesture.view);
        if (count === 2) this.options.api.undo();
        if (count === 3) this.options.api.redo();
        return true;
      }
    }

    return false;
  }
  private commitPreview() {
    const preview = this.options.surface.preview;
    this.options.surface.clearPreview();
    if (!preview) return;
    switch (preview.kind) {
      case 'ink':
        this.options.edit({ put: [preview.stroke], remove: [] });
        break;
      case 'erase':
        this.options.edit({ put: [], remove: [...preview.ids] });
        break;
      case 'move':
        this.options.api.moveSelection(preview.dx, preview.dy);
        break;
      case 'lasso': {
        const path = preview.points;
        const tolerance = 4 / this.options.surface.view.zoom;
        const hits = this.options
          .store()
          .search(bounds(path, path.length < 3 ? tolerance : 0))
          .filter((s) =>
            path.length < 3 ? touches(s, [path[0], path[0]], tolerance) : inLasso(s, path),
          );
        this.options.api.select(hits.map((s) => s.id));
      }
    }
  }

  private bindPointers() {
    this.listen('pointerdown', this.start);
    this.listen('pointermove', (e) => {
      if (!this.down.has(e.pointerId)) return;
      e.preventDefault();
      const series = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
      for (const event of series) this.move(event);
      this.move(e);
    });
    this.listen('pointerup', this.end);
    for (const name of ['pointercancel', 'lostpointercapture'] as const)
      this.listen(name, (e) => {
        if (this.down.has(e.pointerId)) this.cancel();
      });
    this.listen('wheel', (e) => {
      e.preventDefault();
      if (this.down.size) return;
      const v = this.options.surface.view;
      const scale =
        e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.options.surface.root.clientHeight : 1;
      if (e.ctrlKey || e.metaKey) {
        this.options.api.setViewport(
          anchorZoom(
            v,
            this.options.surface.world(this.options.surface.local(e)),
            Math.exp(-e.deltaY * scale * 0.007),
          ),
        );
      } else
        this.options.api.setViewport({
          x: v.x + (e.deltaX * scale) / v.zoom,
          y: v.y + (e.deltaY * scale) / v.zoom,
          zoom: v.zoom,
        });
    });
  }
  private bindKeys() {
    this.listen('keydown', (e) => {
      if (e.target !== this.options.surface.root) return;

      const k = e.key.toLowerCase();
      if (k === 'escape') {
        if (this.down.size) this.cancel();
        else this.options.api.select([]);
      } else if (k === ' ') this.space = true;
      else if (this.down.size) return;
      else if (!this.shortcut(e, k)) return;
      e.preventDefault();
      e.stopPropagation();
    });
    this.listen('keyup', (e) => {
      if (e.key === ' ') this.space = false;
    });
    this.listen('blur', () => {
      this.space = false;
    });
    window.addEventListener(
      'blur',
      () => {
        this.space = false;
        this.cancel();
      },
      { signal: this.events.signal },
    );
  }
  private shortcut(e: KeyboardEvent, k: string) {
    const { api } = this.options;
    const mod = e.ctrlKey || e.metaKey;
    const state = api.getState();
    if (!state.readOnly && k === 'z' && mod) {
      if (e.shiftKey) api.redo();
      else api.undo();
    } else if (!state.readOnly && (k === 'delete' || k === 'backspace')) api.deleteSelection();
    else if (mod) return false;
    else return this.navigate(k, e.shiftKey);
    return true;
  }
  private navigate(k: string, shift: boolean) {
    const { api, surface } = this.options;
    const state = api.getState();
    const v = surface.view;
    if (['+', '=', '-'].includes(k))
      api.setViewport({
        ...v,
        zoom: Math.min(256, Math.max(1e-8, v.zoom * (k === '-' ? 0.8 : 1.25))),
      });
    else if (k === '0') api.fitToContent();
    else if (['arrowleft', 'arrowright', 'arrowdown', 'arrowup'].includes(k)) {
      const dx = Number(k === 'arrowright') - Number(k === 'arrowleft'),
        dy = Number(k === 'arrowdown') - Number(k === 'arrowup');
      if (state.selection.length && !state.readOnly)
        api.moveSelection(dx * (shift ? 10 : 1), dy * (shift ? 10 : 1));
      else api.setViewport({ ...v, x: v.x + (dx * 40) / v.zoom, y: v.y + (dy * 40) / v.zoom });
    } else return false;

    return true;
  }
  destroy() {
    this.events.abort();
    this.cancel();
  }
}
export const bindInput = (options: InputOptions) => new PaperInput(options);
