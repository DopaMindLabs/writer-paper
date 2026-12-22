// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import {
  createDocument,
  applyChanges,
  parseDocument,
  serializeDocument,
} from '@dopamindlabs/writer-paper/core';
import { defaultBrushes } from '@dopamindlabs/writer-paper/brushes';
import { exportSVG } from '@dopamindlabs/writer-paper/export';

describe('Writer Paper workspace', () => {
  it('resolves all public modules from the compiled package', () => {
    const lookup = createRequire(new URL('../package.json', import.meta.url)).resolve;
    for (const suffix of [
      '',
      '/core',
      '/export',
      '/brushes',
      '/react',
      '/styles.css',
      '/drawing',
      '/drawing/export',
    ]) {
      expect(lookup(`@dopamindlabs/writer-paper${suffix}`)).toContain(
        fileURLToPath(new URL('../dist/', import.meta.url)),
      );
    }
  });

  it.each(['pen', 'pencil', 'highlighter'] as const)('round trips a %s stroke', async (brush) => {
    const stroke = {
      id: 's1',
      brush,
      order: 0,
      style: defaultBrushes[brush],
      points: [
        { x: 1, y: 1, pressure: 0.3 },
        { x: 8, y: 2 },
      ],
    };
    const drawing = applyChanges(createDocument('grid'), { put: [stroke], remove: [] });
    expect(parseDocument(serializeDocument(drawing))).toEqual(drawing);
    const image = await exportSVG(drawing, { includeGuides: true });
    const markup = await image.text();
    expect(markup).toContain(stroke.style.color);
    expect(markup).toContain('<pattern');
    expect(applyChanges(drawing, { put: [], remove: ['s1'] })).toEqual(createDocument('grid'));
  });

  it.each([
    '{',
    'null',
    '{}',
    '{"version":2,"strokes":[],"guide":"off"}',
    '{"version":1,"strokes":[null],"guide":"grid"}',
  ])('rejects invalid drawings %s', (json) => {
    expect(() => parseDocument(json)).toThrow();
  });
});

describe('Paper file compatibility', () => {
  const dot = {
    id: 'dot',
    brush: 'highlighter' as const,
    style: defaultBrushes.highlighter,
    order: 1,
    points: [{ x: 40, y: 30 }],
  };
  it('orders simultaneous strokes by ID and rejects duplicate or conflicting updates', () => {
    const ink = createDocument();
    const put = [dot, { ...dot, id: 'b' }, { ...dot, id: 'z' }, { ...dot, id: 'first', order: 0 }];
    const changes = { put, remove: [], guide: 'ruled' as const };
    const drawing = applyChanges(ink, changes);
    expect(drawing.strokes.map((s) => s.id)).toEqual(['first', 'b', 'dot', 'z']);
    expect(drawing.guide).toBe('ruled');
    expect(() => applyChanges(drawing, { ...changes, put: [dot, dot] })).toThrow(/Duplicate/);
    expect(() => applyChanges(drawing, { ...changes, remove: ['dot'] })).toThrow(/conflicting/);
    expect(ink.strokes).toHaveLength(0);
  });

  it('exports a blank page, a ruled white sheet and single ink dots', async () => {
    const empty = await exportSVG(createDocument());
    expect(await empty.text()).toContain('viewBox="0 0 2048 2048"');
    const page = { ...createDocument('ruled'), strokes: [dot] };
    const image = await exportSVG(page, { background: 'white', includeGuides: true });
    const markup = await image.text();
    expect(markup).toContain('fill="#fff"');
    expect(markup).toContain('M0 0H32"');
    expect(markup).toContain(dot.style.color);
    await expect(exportSVG(page, { maxEdge: 0 })).rejects.toMatchObject({ code: 'INVALID_OPTION' });
    await expect(exportSVG(page, { maxEdge: 4097 })).rejects.toMatchObject({
      code: 'INVALID_OPTION',
    });
  });
});
