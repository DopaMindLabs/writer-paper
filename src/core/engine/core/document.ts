import type {
  BrushStyle,
  ChangeSet,
  Guide,
  PaperDocument,
  PaperErrorCode,
  Point,
  Stroke,
} from './types.js';

export class PaperError extends Error {
  constructor(
    public readonly code: PaperErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'PaperError';
  }
}

export const check: (value: unknown, code: PaperErrorCode, message: string) => asserts value = (
  value,
  code,
  message,
) => {
  if (!value) throw new PaperError(code, message);
};

export const validGuide = (v: unknown): v is Guide => v === 'off' || v === 'grid' || v === 'ruled';
const unit = (v: number) => Number.isFinite(v) && v >= 0 && v <= 1;
const idOk = (v: string) => typeof v === 'string' && v.trim().length > 0;
const keys = (obj: unknown, allowed: string[]) =>
  !!obj &&
  typeof obj === 'object' &&
  !Array.isArray(obj) &&
  Object.keys(obj).every((k) => allowed.includes(k));

export const validStyle = (s: BrushStyle) => {
  return (
    keys(s, ['color', 'width', 'opacity']) &&
    typeof s.color === 'string' &&
    /^#[a-fA-F0-9]{6}$/.test(s.color) &&
    Number.isFinite(s.width) &&
    s.width > 0 &&
    unit(s.opacity)
  );
};

const point = (p: Point, code: PaperErrorCode): Point => {
  check(
    keys(p, ['x', 'y', 'pressure']) &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y) &&
      (p.pressure === undefined || unit(p.pressure)),
    code,
    'Invalid ink sample',
  );
  return Object.freeze(
    p.pressure === undefined ? { x: p.x, y: p.y } : { x: p.x, y: p.y, pressure: p.pressure },
  );
};

const isBrush = (b: unknown) => b === 'pen' || b === 'pencil' || b === 'highlighter';
const trustedStrokes = new WeakSet<Stroke>();
const stroke = (s: Stroke, code: PaperErrorCode): Stroke => {
  if (trustedStrokes.has(s)) return s;
  check(
    keys(s, ['id', 'order', 'brush', 'style', 'points']) &&
      idOk(s.id) &&
      Number.isSafeInteger(s.order) &&
      s.order >= 0,
    code,
    'Invalid stroke identity or order',
  );
  check(isBrush(s.brush) && validStyle(s.style), code, 'Invalid brush or style');
  check(Array.isArray(s.points) && s.points.length > 0, code, 'A stroke needs at least one point');
  const { id, order, brush, style } = s;
  const result = Object.freeze({
    id,
    order,
    brush,
    style: Object.freeze({ color: style.color, width: style.width, opacity: style.opacity }),
    points: Object.freeze(Array.from(s.points, (p: Point) => point(p, code))),
  });
  trustedStrokes.add(result);
  return result;
};
export const compare = (a: Stroke, b: Stroke) =>
  a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

const uniqueStrokes = (items: readonly Stroke[], code: PaperErrorCode) => {
  check(Array.isArray(items), code, 'Expected a stroke array');
  const seen = new Set<string>();
  return Array.from(items, (item: Stroke) => {
    const clean = stroke(item, code);
    check(!seen.has(clean.id), code, 'Duplicate stroke identifier');
    seen.add(clean.id);
    return clean;
  });
};

const snapshot = (guide: Guide, strokes: Stroke[]): PaperDocument => {
  return Object.freeze({ version: 1, guide, strokes: Object.freeze(strokes.sort(compare)) });
};

const isDrawing = (d: unknown): d is { version: number; guide: unknown; strokes: unknown } =>
  typeof d === 'object' &&
  d !== null &&
  'version' in d &&
  typeof d.version === 'number' &&
  keys(d, ['version', 'guide', 'strokes']);
export const normalize = (d: unknown) => {
  check(isDrawing(d), 'INVALID_DOCUMENT', 'Expected a versioned drawing');
  check(d.version === 1, 'UNSUPPORTED_VERSION', 'Unsupported drawing version');
  check(validGuide(d.guide), 'INVALID_DOCUMENT', 'Unknown guide');
  check(Array.isArray(d.strokes), 'INVALID_DOCUMENT', 'Expected a stroke array');
  return snapshot(d.guide, uniqueStrokes(d.strokes, 'INVALID_DOCUMENT'));
};

export const createDocument = (guide: Guide = 'off'): PaperDocument => {
  check(validGuide(guide), 'INVALID_OPTION', 'Unknown guide');
  return snapshot(guide, []);
};

export const parseDocument = (json: string): PaperDocument => {
  let d: unknown;
  try {
    d = JSON.parse(json);
  } catch {
    throw new PaperError('INVALID_DOCUMENT', 'Expected valid drawing JSON');
  }
  return normalize(d);
};
export const serializeDocument = (document: PaperDocument): string => {
  return JSON.stringify(normalize(document));
};

export const validateChanges = (batch: ChangeSet): ChangeSet => {
  const code = 'INVALID_CHANGE';
  check(
    keys(batch, ['put', 'remove', 'guide']) &&
      Array.isArray(batch.remove) &&
      (batch.guide === undefined || validGuide(batch.guide)),
    code,
    'Invalid change batch',
  );
  const put = uniqueStrokes(batch.put, code);
  const seen = new Set(put.map((s) => s.id));
  const remove = Array.from(batch.remove, (id: string) => {
    check(idOk(id) && !seen.has(id), code, 'Invalid or conflicting stroke identifier');
    seen.add(id);
    return id;
  });
  return Object.freeze({
    put: Object.freeze(put),
    remove: Object.freeze(remove),
    ...(batch.guide === undefined ? {} : { guide: batch.guide }),
  });
};

export const applyChanges = (document: PaperDocument, changes: ChangeSet): PaperDocument => {
  const d = normalize(document),
    c = validateChanges(changes);
  const strokes = new Map(d.strokes.map((s) => [s.id, s]));
  for (const id of c.remove) strokes.delete(id);
  for (const s of c.put) strokes.set(s.id, s);
  return snapshot(c.guide ?? d.guide, [...strokes.values()]);
};
