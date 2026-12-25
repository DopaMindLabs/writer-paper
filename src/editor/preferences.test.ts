import { expect, it, vi } from 'vitest';
import { preferences } from './preferences';

const load = (fields: Record<string, unknown>) => {
  const defaults = preferences({getItem: () => null, setItem: vi.fn()});
  const data = JSON.stringify({...defaults, hand:'Left', ...fields});
  return preferences({getItem: () => data, setItem: vi.fn()});
};

it.each([
  {tools:[]}, {tools:['brush', 'brush']}, {tools:['hand']}, {tools:['layers']},
  {tools:['unknown']}, {tools:Array(8).fill('brush')}, {gestures:{}},
])('rejects unusable stored controls %j as a unit', fields => {
  expect(load(fields).hand).toBe('Right');
});

it('preserves the chosen order of the configurable tools', () => {
  expect(load({tools:['annotate','brush']})).toMatchObject({hand:'Left', tools:['annotate','brush']});
});

it('rejects paper settings that would prevent a new drawing from opening', () => {
  const {paper} = load({});
  expect(load({paper:{...paper, spacing:50000}}).hand).toBe('Right');
});
