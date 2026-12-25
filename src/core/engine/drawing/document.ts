import { check } from '../core/document.js';
import {
  validateDrawing,
  type DrawingDocument,
  type Layer,
  type Mark,
  type Frame,
  type Paper,
} from './model.js';

export const makeLayer = (name: string, marks: Mark[] = []): Layer => ({
  name,
  marks,
  visible: true,
  opacity: 1,
  locked: false,
  clip: false,
  alphaLock: false,
  blend: 'source-over',
});
export const newFrame = (): Frame => ({ layers: [makeLayer('Ink')] });
type CanvasOptions = Partial<
  Pick<DrawingDocument, 'width' | 'height' | 'infinite' | 'background' | 'dpi' | 'fps' | 'loop'>
> & { paper?: Partial<Paper> };
export const newCanvas = ({ paper, ...settings }: CanvasOptions = {}): DrawingDocument =>
  validateDrawing({
    version: 2,
    width: 1920,
    height: 1080,
    dpi: 96,
    infinite: false,
    background: '#ffffff',
    frames: [newFrame()],
    fps: 12,
    loop: true,
    brushes: [],
    palettes: [],
    ...settings,
    paper: {
      style: 'blank',
      spacing: 24,
      strength: 0.45,
      colour: '#888888',
      scale: true,
      snap: false,
      includeInExport: false,
      ...paper,
    },
  });
const physical = { A4: [210, 297], A5: [148, 210], postcard: [105, 148], journal: [180, 120] };
const screen = { screen: [1920, 1080], square: [2048, 2048], '4K': [3840, 2160] };
export const paperSize = (
  format: keyof typeof physical | keyof typeof screen,
  dpi = 300,
  rotate = false,
) => {
  const [x, y] = { ...physical, ...screen }[format];
  const px = (n: number) => (format in physical ? Math.round((n * dpi) / 25.4) : n);
  return { width: px(rotate ? y : x), height: px(rotate ? x : y), dpi };
};
export const deleteFrame = (doc: DrawingDocument, index: number) => {
  check(
    Number.isInteger(index) && doc.frames[index] && doc.frames.length > 1,
    'INVALID_CHANGE',
    'Cannot delete frame',
  );
  doc.frames.splice(index, 1);
};
const layerAt = (frame: Frame, index: number) => {
  check(Number.isInteger(index) && frame.layers[index], 'INVALID_CHANGE', 'Unknown layer');
  return frame.layers[index];
};
export const duplicateLayer = (frame: Frame, index: number) => {
  const layer = structuredClone(layerAt(frame, index));
  frame.layers.splice(index + 1, 0, layer);
  return layer;
};
export const moveLayer = (frame: Frame, index: number, to: number) => {
  const layer = layerAt(frame, index);
  layerAt(frame, to);
  frame.layers.splice(index, 1);
  frame.layers.splice(to, 0, layer);
};
export const deleteLayer = (frame: Frame, index: number) => {
  check(
    !layerAt(frame, index).locked && frame.layers.length > 1,
    'INVALID_CHANGE',
    'Cannot delete layer',
  );
  frame.layers.splice(index, 1);
};
export const duplicateFrame = (doc: DrawingDocument, index: number) => {
  check(
    Number.isInteger(index) && index >= 0 && index < doc.frames.length,
    'INVALID_OPTION',
    'Unknown frame',
  );
  doc.frames.splice(index + 1, 0, structuredClone(doc.frames[index]));
};
export const frameAt = (doc: DrawingDocument, milliseconds: number) => {
  check(Number.isFinite(milliseconds) && milliseconds >= 0, 'INVALID_OPTION', 'Invalid playhead');
  const index = Math.floor((milliseconds * doc.fps) / 1000);
  return doc.loop ? index % doc.frames.length : Math.min(doc.frames.length - 1, index);
};
const freeze = (data: DrawingDocument) => {
  const pending: object[] = [data];
  let current: object | undefined;
  while ((current = pending.pop()) !== undefined) {
    for (const item of Object.values(current) as unknown[])
      if (item && typeof item === 'object') pending.push(item);
    Object.freeze(current);
  }
  return data;
};
export interface DrawingEvent {
  readonly origin: 'edit' | 'undo' | 'redo' | 'external';
  readonly drawing: DrawingDocument;
}
type Listener = (event: DrawingEvent) => void;
type Edit = (draft: DrawingDocument) => void;

class DrawingController {
  private past: DrawingDocument[] = [];
  private future: DrawingDocument[] = [];
  private listeners = new Set<Listener>();
  private current: DrawingDocument;
  private readOnly = false;
  constructor(initial: DrawingDocument) {
    this.current = freeze(validateDrawing(initial));
  }
  getDocument() {
    return this.current;
  }
  get canUndo() {
    return !this.readOnly && this.past.length > 0;
  }
  get canRedo() {
    return !this.readOnly && this.future.length > 0;
  }
  setReadOnly(enabled: boolean) {
    this.readOnly = enabled;
  }
  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  private emit(origin: DrawingEvent['origin']) {
    const event = { origin, drawing: this.current };
    for (const fn of this.listeners) fn(event);
  }
  edit(change: Edit) {
    check(!this.readOnly, 'READ_ONLY', 'Drawing is read only');
    const draft = structuredClone(this.current);
    change(draft);
    const next = validateDrawing(draft);
    if (JSON.stringify(next) === JSON.stringify(this.current)) return;
    this.past.push(this.current);
    if (this.past.length > 100) this.past.shift();
    this.future = [];
    this.current = freeze(next);
    this.emit('edit');
  }
  applyExternal(drawing: DrawingDocument) {
    const next = validateDrawing(drawing);
    if (JSON.stringify(next) === JSON.stringify(this.current)) return;
    this.current = freeze(next);
    this.past = [];
    this.future = [];
    this.emit('external');
  }
  private travel(direction: 'undo' | 'redo') {
    check(!this.readOnly, 'READ_ONLY', 'Drawing is read only');
    const undo = direction === 'undo';
    const next = (undo ? this.past : this.future).pop();
    if (!next) return false;
    (undo ? this.future : this.past).push(this.current);
    this.current = next;
    this.emit(direction);
    return true;
  }
  undo() {
    return this.travel('undo');
  }
  redo() {
    return this.travel('redo');
  }
}
export const createDrawing = (initial: DrawingDocument = newCanvas()) =>
  new DrawingController(initial);
export type { DrawingController };
