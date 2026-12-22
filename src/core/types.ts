export type Guide = 'off' | 'ruled' | 'grid';
export type Brush = 'pen' | 'pencil' | 'highlighter';
export type Tool = Brush | 'eraser' | 'lasso' | 'hand';

export interface Point {
  readonly x: number;
  readonly y: number;
  readonly pressure?: number;
}

export interface BrushStyle {
  readonly color: string;
  readonly width: number;
  readonly opacity: number;
}

export interface Stroke {
  readonly id: string;
  readonly order: number;
  readonly brush: Brush;
  readonly style: BrushStyle;
  readonly points: readonly Point[];
}

export interface PaperDocument {
  readonly version: 1;
  readonly guide: Guide;
  readonly strokes: readonly Stroke[];
}

export interface ChangeSet {
  readonly put: readonly Stroke[];
  readonly remove: readonly string[];
  readonly guide?: Guide;
}

export type PaperErrorCode =
  | 'INVALID_DOCUMENT'
  | 'UNSUPPORTED_VERSION'
  | 'INVALID_CHANGE'
  | 'INVALID_OPTION'
  | 'ALREADY_MOUNTED'
  | 'READ_ONLY'
  | 'DISPOSED'
  | 'INPUT_FAILED'
  | 'RENDER_FAILED'
  | 'EXPORT_FAILED';
