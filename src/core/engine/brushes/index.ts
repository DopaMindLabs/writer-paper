import type { Brush, BrushStyle } from '../core/index.js';
export const defaultBrushes: Readonly<Record<Brush, BrushStyle>> = Object.freeze({
  pen: Object.freeze({ color: '#252820', width: 3, opacity: 1 }),
  pencil: Object.freeze({ color: '#484943', width: 2, opacity: 0.8 }),
  highlighter: Object.freeze({ color: '#ebbb24', width: 18, opacity: 0.42 }),
});
