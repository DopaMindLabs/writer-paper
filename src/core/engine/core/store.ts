import RBush from 'rbush';
import { bounds, type Box } from './geometry.js';
import { compare, normalize, validateChanges } from './document.js';
import type { ChangeSet, Guide, PaperDocument, Stroke } from './types.js';

interface Item extends Box {
  stroke: Stroke;
}
interface Edit {
  forward: ChangeSet;
  backward: ChangeSet;
}
const same = (a: Stroke | undefined, b: Stroke) =>
  a === b || (!!a && JSON.stringify(a) === JSON.stringify(b));

export class InkStore {
  private tree = new RBush<Item>();
  private items = new Map<string, Item>();
  private past: Edit[] = [];
  private future: Edit[] = [];
  private cache?: PaperDocument;
  private highest = -1;
  guide: Guide;
  constructor(d: PaperDocument) {
    const doc = normalize(d);
    this.guide = doc.guide;
    for (const s of doc.strokes) this.items.set(s.id, this.entry(s));
    this.tree.load([...this.items.values()]);
    this.cache = doc;
  }
  private entry(s: Stroke) {
    this.highest = Math.max(this.highest, s.order);
    return { ...bounds(s.points, s.style.width), stroke: s };
  }
  get nextOrder() {
    return this.highest + 1;
  }
  get canUndo() {
    return this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }
  get(id: string) {
    return this.items.get(id)?.stroke;
  }
  pick(ids: readonly string[]) {
    return ids.flatMap((id) => this.get(id) ?? []).sort(compare);
  }
  search(area: Box) {
    return this.tree
      .search(area)
      .map((i) => i.stroke)
      .sort(compare);
  }
  snapshot(): PaperDocument {
    return (this.cache ??= Object.freeze({
      version: 1,
      guide: this.guide,
      strokes: Object.freeze([...this.items.values()].map((i) => i.stroke).sort(compare)),
    }));
  }
  private write(batch: ChangeSet) {
    this.cache = undefined;
    this.guide = batch.guide ?? this.guide;
    for (const id of batch.remove) {
      const item = this.items.get(id);
      if (item) this.tree.remove(item);
      this.items.delete(id);
    }
    for (const s of batch.put) {
      const old = this.items.get(s.id);
      if (old) this.tree.remove(old);
      const item = this.entry(s);
      this.items.set(s.id, item);
      this.tree.insert(item);
    }
  }
  commit(input: ChangeSet, external = false): ChangeSet | undefined {
    const c = validateChanges(input);
    const put = c.put.filter((s) => !same(this.get(s.id), s));
    const remove = c.remove.filter((id) => this.items.has(id));
    const guide = c.guide !== undefined && c.guide !== this.guide;
    if (!put.length && !remove.length && !guide) return;
    const forward = validateChanges({ put, remove, ...(guide ? { guide: c.guide } : {}) });
    const ids = new Set([...remove, ...put.map((s) => s.id)]);
    if (external) {
      // An external overwrite mustn't turn undo into a stale local write.
      const unaffected = ({ forward: f }: Edit) =>
        !(guide && f.guide !== undefined) &&
        !f.put.some((s) => ids.has(s.id)) &&
        !f.remove.some((id) => ids.has(id));
      this.past = this.past.filter(unaffected);
      this.future = this.future.filter(unaffected);
    } else {
      const backward = validateChanges({
        put: this.pick([...ids]),
        remove: [...ids].filter((id) => !this.items.has(id)),
        ...(guide ? { guide: this.guide } : {}),
      });
      this.past.push({ forward, backward });
      if (this.past.length > 200) this.past.shift();
      this.future = [];
    }
    this.write(forward);
    return forward;
  }
  travel(redo: boolean) {
    const edit = (redo ? this.future : this.past).pop();
    if (!edit) return;
    const batch = redo ? edit.forward : edit.backward;
    this.write(batch);
    const stack = redo ? this.past : this.future;
    stack.push(edit);
    return batch;
  }
}
