// @vitest-environment node
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

it('keeps extensionless imports unambiguous on case-insensitive file systems', () => {
  const files = readdirSync(join(import.meta.dirname, '../src'), { recursive: true, encoding: 'utf8' });
  const modules = new Map<string, string[]>();
  for (const file of files) {
    if (!/\.tsx?$/i.test(file)) continue;
    const key = file.replace(/\.tsx?$/i, '').toLowerCase();
    modules.set(key, [...(modules.get(key) ?? []), file]);
  }
  expect([...modules.values()].filter(matches => matches.length > 1)).toEqual([]);
});
