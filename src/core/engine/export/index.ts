import type { PaperDocument } from '../core/index.js';
import { check, normalize, PaperError } from '../core/document.js';
import { extent } from '../core/geometry.js';
import { layers, paint, guides, guideStep } from '../browser/ink.js';
import type { ExportOptions } from './types.js';
export type { ExportOptions } from './types.js';

const edgeLength = (options: ExportOptions | null) => {
  check(
    options && typeof options === 'object' && !Array.isArray(options),
    'INVALID_OPTION',
    'Expected image options',
  );
  const { maxEdge: edge = 2048 } = options;
  check(
    Number.isInteger(edge) &&
      edge >= 1 &&
      edge <= 4096 &&
      (options.background === undefined || ['white', 'transparent'].includes(options.background)) &&
      (options.includeGuides === undefined || typeof options.includeGuides === 'boolean'),
    'INVALID_OPTION',
    'Invalid image options',
  );
  return edge;
};
const frame = (input: PaperDocument, options: ExportOptions) => {
  const doc = normalize(input);
  const edge = edgeLength(options);
  const box = doc.strokes.length
    ? extent(doc.strokes)
    : { minX: 0, minY: 0, maxX: edge, maxY: edge };
  const w = box.maxX - box.minX,
    h = box.maxY - box.minY;
  const scale = edge / Math.max(w, h);
  check(Number.isFinite(scale) && scale > 0, 'EXPORT_FAILED', 'Cannot scale ink bounds');
  const width = Math.max(1, Math.min(edge, Math.ceil(w * scale)));
  const height = Math.max(1, Math.min(edge, Math.ceil(h * scale)));
  return {
    doc,
    box,
    width,
    height,
    scale,
    guide: options.includeGuides ? doc.guide : ('off' as const),
    white: options.background === 'white',
  };
};

const svgImage = (input: PaperDocument, options: ExportOptions) => {
  const { doc, box, width, height, scale, guide, white } = frame(input, options);
  const view = [box.minX, box.minY, width / scale, height / scale].join(' ');
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}" viewBox="${view}">`,
  ];
  const rect = (fill: string) =>
    `<rect x="${String(box.minX)}" y="${String(box.minY)}" width="${String(width / scale)}" height="${String(height / scale)}" fill="${fill}"/>`;
  if (white) svg.push(rect('#fff'));
  if (guide !== 'off') {
    const step = guideStep(guide, scale);
    check(Number.isFinite(step), 'EXPORT_FAILED', 'Cannot scale guides');
    svg.push(
      `<defs><pattern id="lines" width="${String(step)}" height="${String(step)}" patternUnits="userSpaceOnUse"><path d="M0 0H${String(step)}${guide === 'grid' ? 'M0 0V' + String(step) : ''}" stroke="#d3d8df" stroke-width="${String(1 / scale)}"/></pattern></defs>`,
      rect('url(#lines)'),
    );
  }
  for (const s of doc.strokes) {
    for (const { d, alpha } of layers(s))
      svg.push(
        `<path fill="${s.style.color}" opacity="${String(alpha * s.style.opacity)}" d="${d}"/>`,
      );
  }
  svg.push('</svg>');
  check(
    !svg.some((part) => /NaN|Infinity/.test(part)),
    'EXPORT_FAILED',
    'Cannot represent ink at this scale',
  );
  return new Blob(svg, { type: 'image/svg+xml' });
};
export const exportSVG = (input: PaperDocument, options: ExportOptions = {}): Promise<Blob> => {
  try {
    return Promise.resolve(svgImage(input, options));
  } catch (error) {
    return Promise.reject(
      error instanceof Error ? error : new PaperError('EXPORT_FAILED', 'SVG export failed'),
    );
  }
};
export const exportPNG = async (
  input: PaperDocument,
  options: ExportOptions = {},
): Promise<Blob> => {
  const { doc, box, width, height, scale, guide, white } = frame(input, options);
  try {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');
    check(ctx, 'EXPORT_FAILED', 'Canvas unavailable');
    if (white) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.scale(scale, scale);
    ctx.translate(-box.minX, -box.minY);
    guides(ctx, box, { scale, mode: guide, color: '#d3d8df' });
    for (const s of doc.strokes) paint(ctx, s);
    return await new Promise<Blob>((resolve, reject) => {
      c.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new PaperError('EXPORT_FAILED', 'PNG encoding failed'));
      }, 'image/png');
    });
  } catch {
    throw new PaperError('EXPORT_FAILED', 'PNG export requires a working browser canvas');
  }
};
