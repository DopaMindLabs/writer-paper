import { defaultBrushes } from '../brushes/index.js';
import { check, validStyle, validGuide } from '../core/document.js';
import {
  createDocument,
  PaperError,
  type Brush,
  type ChangeSet,
  type Stroke,
} from '../core/index.js';
import { translate } from '../core/geometry.js';
import { InkStore } from '../core/InkStore.js';
import type { PaperController, PaperEvents, PaperOptions, PaperState, Viewport } from './types.js';
import { Surface, isTheme, viewport } from './Surface.js';
import { bindInput } from './bindInput.js';

const mounts = new WeakSet<HTMLElement>();
const brush = (s: unknown): s is Brush => typeof s === 'string' && Object.hasOwn(defaultBrushes, s);
const flag = (v: boolean) => {
  check(typeof v === 'boolean', 'INVALID_OPTION', 'Expected a boolean');
};
type EventName = keyof PaperEvents;
type Listener<T extends EventName> = (e: PaperEvents[T]) => void;
type Listeners = { [K in EventName]: Set<Listener<K>> };

const validTool = (tool: unknown) =>
  brush(tool) || tool === 'hand' || tool === 'lasso' || tool === 'eraser';
const objectValue = (value: unknown) => !!value && typeof value === 'object';
const validateMount = (options?: Partial<PaperOptions>) => {
  check(
    options?.container?.nodeType === 1 && typeof options.label === 'string' && options.label.trim(),
    'INVALID_OPTION',
    'A container and accessible label are required',
  );
};
class PaperSession {
  private disposed = false;
  private store: InkStore;
  private state: PaperState;
  private readonly surface: Surface;
  private readonly input: ReturnType<typeof bindInput>;
  readonly api: PaperController;
  private readonly listeners: Listeners = {
    change: new Set(),
    viewport: new Set(),
    state: new Set(),
    error: new Set(),
  };

  constructor(options: PaperOptions) {
    validateMount(options);
    const {
      container,
      label,
      initialDocument = createDocument(),
      initialViewport,
      theme = 'light',
      readOnly = false,
      fingerDrawing = false,
    } = options;
    check(!mounts.has(container), 'ALREADY_MOUNTED', 'Paper is already mounted here');
    check(isTheme(theme), 'INVALID_OPTION', 'Unknown theme');
    flag(readOnly);
    flag(fingerDrawing);
    this.store = new InkStore(initialDocument);
    this.state = Object.freeze({
      theme,
      readOnly,
      fingerDrawing,
      palmRejection: true,
      tool: 'pen',
      guide: this.store.guide,
      selection: Object.freeze([]),
      canUndo: false,
      canRedo: false,
      brushes: defaultBrushes,
    });

    this.surface = new Surface({
      container,
      label,
      initial: initialViewport === undefined ? undefined : viewport(initialViewport),
      getStore: () => this.store,
      getState: () => this.state,
      onError: this.report,
    });
    this.api = this.createApi(container);
    this.input = bindInput({
      surface: this.surface,
      api: this.api,
      store: () => this.store,
      edit: this.edit,
      report: this.report,
    });
    mounts.add(container);
  }
  private emit<K extends EventName>(name: K, value: PaperEvents[K]) {
    const handlers: Set<Listener<K>> = this.listeners[name];
    for (const fn of [...handlers]) {
      if (this.disposed) break;
      try {
        fn(value);
      } catch (error) {
        queueMicrotask(() => {
          throw error;
        });
      }
    }
  }
  private readonly report = (error: PaperError) => {
    this.emit('error', error);
  };
  private writable() {
    check(!this.state.readOnly, 'READ_ONLY', 'This drawing is read only');
  }
  private update(patch: Partial<PaperState>, event?: PaperEvents['change']) {
    const next = { ...this.state, ...patch, guide: this.store.guide };
    next.canUndo = !next.readOnly && this.store.canUndo;
    next.canRedo = !next.readOnly && this.store.canRedo;
    const changed = (Object.keys(next) as (keyof PaperState)[]).some(
      (k) => next[k] !== this.state[k],
    );
    if (changed) this.state = Object.freeze(next);
    this.surface.request();
    if (event) this.emit('change', Object.freeze(event));
    if (changed) this.emit('state', this.state);
  }
  private changed(changes: ChangeSet | undefined, origin?: PaperEvents['change']['origin']) {
    if (!changes) return;
    const selection = this.state.selection.filter((id) => this.store.get(id));
    this.update(
      selection.length === this.state.selection.length
        ? {}
        : { selection: Object.freeze(selection) },
      origin ? { origin, changes } : undefined,
    );
  }
  private readonly edit = (c: ChangeSet) => {
    this.writable();
    this.changed(this.store.commit(c), 'edit');
  };
  private travel(redo: boolean) {
    this.writable();
    this.input.cancel();
    const batch = this.store.travel(redo);
    this.changed(batch, redo ? 'redo' : 'undo');
    return !!batch;
  }
  private setViewport(raw: Viewport) {
    const v = viewport(raw),
      old = this.surface.view;
    if (v.x === old.x && v.y === old.y && v.zoom === old.zoom) return;
    this.surface.view = v;
    this.surface.request();
    this.emit('viewport', v);
  }
  private select(ids: readonly string[]) {
    check(
      Array.isArray(ids) && ids.every((id) => typeof id === 'string'),
      'INVALID_OPTION',
      'Expected stroke IDs',
    );
    const selection = Object.freeze([...new Set(ids)].filter((id) => this.store.get(id)));
    if (
      selection.length === this.state.selection.length &&
      selection.every((id, i) => this.state.selection[i] === id)
    )
      return;
    this.update({ selection });
  }
  private documents(): Pick<
    PaperController,
    'getDocument' | 'loadDocument' | 'applyExternal' | 'getState'
  > {
    return {
      getDocument: () => this.store.snapshot(),
      loadDocument: (doc, v) => {
        const replacement = new InkStore(doc);
        const next = v === undefined ? this.surface.fit(replacement) : viewport(v);
        this.input.cancel();
        this.store = replacement;
        this.update(this.state.selection.length ? { selection: Object.freeze([]) } : {});
        if (!this.disposed) this.setViewport(next);
      },
      applyExternal: (c) => {
        const delta = this.store.commit(c, true);
        if (!delta) return;
        const preview = this.surface.preview;
        const touched = new Set([...delta.remove, ...delta.put.map((s) => s.id)]);
        const conflicts = (id: string) => touched.has(id);
        if (
          preview &&
          ((preview.kind === 'ink' && conflicts(preview.stroke.id)) ||
            ((preview.kind === 'move' || preview.kind === 'erase') &&
              [...preview.ids].some(conflicts)))
        )
          this.input.cancel();
        this.changed(delta);
      },
      getState: () => this.state,
    };
  }
  private tools(): Pick<PaperController, 'setTool' | 'getBrush' | 'setBrush' | 'setGuide'> {
    return {
      setTool: (tool) => {
        check(validTool(tool), 'INVALID_OPTION', 'Unknown tool');
        if (tool === this.state.tool) return;
        this.input.cancel();
        this.update({ tool, selection: Object.freeze([]) });
      },
      getBrush: (b) => {
        check(brush(b), 'INVALID_OPTION', 'Unknown brush');
        return this.state.brushes[b];
      },
      setBrush: (b, style) => {
        check(brush(b) && objectValue(style), 'INVALID_OPTION', 'Expected a brush and style');
        const current = this.state.brushes[b];
        const next = Object.freeze({ ...current, ...style });
        check(!Array.isArray(style) && validStyle(next), 'INVALID_OPTION', 'Invalid brush setting');
        if (
          current.width === next.width &&
          current.opacity === next.opacity &&
          current.color === next.color
        )
          return;
        this.update({ brushes: Object.freeze({ ...this.state.brushes, [b]: next }) });
      },
      setGuide: (guide) => {
        check(validGuide(guide), 'INVALID_OPTION', 'Unknown guide');
        this.edit({ put: [], remove: [], guide });
      },
    };
  }
  private display(): Pick<
    PaperController,
    'setFingerDrawing' | 'setReadOnly' | 'setPalmRejection' | 'setDisplayPalette' | 'setTheme'
  > {
    return {
      setFingerDrawing: (enabled) => {
        flag(enabled);
        if (this.state.fingerDrawing !== enabled) {
          this.input.cancel();
          this.update({ fingerDrawing: enabled });
        }
      },
      setReadOnly: (enabled) => {
        flag(enabled);
        if (this.state.readOnly !== enabled) {
          this.input.cancel();
          this.update({ readOnly: enabled, selection: Object.freeze([]) });
        }
      },
      setPalmRejection: (enabled) => {
        flag(enabled);
        if (this.state.palmRejection !== enabled) {
          this.input.cancel();
          this.update({ palmRejection: enabled });
        }
      },
      setDisplayPalette: (value) => {
        if (value === null) this.surface.palette = undefined;
        else {
          const isColor = (v: string) => typeof v === 'string' && /^#[a-fA-F0-9]{6}$/.test(v);
          check(
            objectValue(value) &&
              objectValue(value.colors) &&
              [
                value.paper,
                value.rule,
                value.accent,
                ...Object.keys(value.colors),
                ...Object.values(value.colors),
              ].every(isColor),
            'INVALID_OPTION',
            'Invalid display palette',
          );
          this.surface.palette = { ...value, colors: { ...value.colors } };
        }
        this.surface.request();
      },
      setTheme: (value) => {
        check(isTheme(value), 'INVALID_OPTION', 'Unknown theme');
        if (value !== this.state.theme) this.update({ theme: value });
      },
    };
  }
  private gestures(): Pick<
    PaperController,
    | 'getViewport'
    | 'setViewport'
    | 'fitToContent'
    | 'select'
    | 'moveSelection'
    | 'deleteSelection'
    | 'cancelGesture'
    | 'undo'
    | 'redo'
  > {
    return {
      getViewport: () => this.surface.view,
      setViewport: (value) => {
        this.setViewport(value);
      },
      fitToContent: () => {
        this.setViewport(this.surface.fit());
      },
      select: (ids) => {
        this.select(ids);
      },
      moveSelection: (dx, dy) => {
        this.writable();
        check(
          Number.isFinite(dx) && Number.isFinite(dy),
          'INVALID_OPTION',
          'Expected finite movement',
        );
        if (!dx && !dy) return;
        const put = this.store.pick(this.state.selection).map((s: Stroke) => translate(s, dx, dy));
        this.edit({ put, remove: [] });
      },
      deleteSelection: () => {
        this.edit({ put: [], remove: this.state.selection });
      },
      cancelGesture: () => {
        this.input.cancel();
      },
      undo: () => this.travel(false),
      redo: () => this.travel(true),
    };
  }
  private createApi(container: HTMLElement): PaperController {
    const methods: PaperController = {
      ...this.documents(),
      ...this.tools(),
      ...this.display(),
      ...this.gestures(),
      on: <K extends EventName>(name: K, handler: Listener<K>) => {
        check(
          Object.hasOwn(this.listeners, name) && typeof handler === 'function',
          'INVALID_OPTION',
          'Expected event and listener',
        );
        const set: Set<Listener<K>> = this.listeners[name];
        set.add(handler);
        return () => {
          set.delete(handler);
        };
      },
      destroy: () => {
        if (this.disposed) return;
        this.disposed = true;
        this.input.destroy();
        this.surface.destroy();
        for (const set of Object.values(this.listeners)) set.clear();
        mounts.delete(container);
      },
    };

    const guard = <F extends (...args: never[]) => unknown>(fn: F) =>
      new Proxy(fn, {
        apply: (target, receiver, args): unknown => {
          check(!this.disposed, 'DISPOSED', 'Paper has been destroyed');
          return Reflect.apply(target, receiver, args);
        },
      });
    for (const [key, fn] of Object.entries(methods)) {
      if (key !== 'destroy') Object.defineProperty(methods, key, { value: guard(fn) });
    }
    return Object.freeze(methods);
  }
}
export const createPaper = (options: PaperOptions): PaperController =>
  new PaperSession(options).api;
