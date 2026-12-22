export interface CanvasPreset {
  name: string;
  width: number;
  height: number;
  unit: 'mm' | 'px';
}

export const canvasPresets: readonly CanvasPreset[] = [
  { name: 'Screen', width: 1920, height: 1080, unit: 'px' },
  { name: 'Square', width: 2048, height: 2048, unit: 'px' },
  { name: 'A4', width: 210, height: 297, unit: 'mm' },
  { name: 'A5', width: 148, height: 210, unit: 'mm' },
  { name: 'Postcard', width: 148, height: 105, unit: 'mm' },
  { name: '4K video', width: 3840, height: 2160, unit: 'px' },
  { name: 'Journal figure', width: 180, height: 120, unit: 'mm' },
];

export const toPixels = (length: number, unit: CanvasPreset['unit'], dpi: number) =>
  Math.round(unit === 'mm' ? (length * dpi) / 25.4 : length);

/** The engine draws canvases up to this many pixels a side. */
export const longestSide = 16384;
