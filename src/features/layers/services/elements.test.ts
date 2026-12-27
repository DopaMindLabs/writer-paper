import { expect, it, vi } from 'vitest';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { readElements, writeElements } from './elements';

it('restores saved elements as separate, editable drawings', () => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  };
  expect(readElements(storage)).toEqual([]);
  const elements = [newCanvas(), newCanvas({ width: 120, height: 90 })];
  writeElements(storage, elements);
  const restored = readElements(storage);
  expect(restored).toEqual(elements);
  expect(restored[0]).not.toBe(elements[0]);
});

it.each(['{', '{}', '["invalid"]'])('leaves corrupt element data untouched (%s)', raw => {
  const storage = { getItem: () => raw, setItem: vi.fn() };
  expect(readElements(storage)).toEqual([]);
  expect(storage.setItem).not.toHaveBeenCalled();
});
