import type {
  Brush,
  BrushStyle,
  ChangeSet,
  Guide,
  PaperDocument,
  Tool,
  PaperError,
} from '../core/index.js';
export interface Viewport {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

export interface DisplayPalette {
  readonly paper: string;
  readonly rule: string;
  readonly accent: string;
  readonly colors: Readonly<Record<string, string>>;
}

export interface PaperOptions {
  container: HTMLElement;
  label: string;
  initialDocument?: PaperDocument;
  initialViewport?: Viewport;
  readOnly?: boolean;
  fingerDrawing?: boolean;
  theme?: 'light' | 'dark' | 'hc-light' | 'hc-dark';
}

export interface PaperState {
  readonly tool: Tool;
  readonly guide: Guide;
  readonly readOnly: boolean;
  readonly fingerDrawing: boolean;
  readonly palmRejection: boolean;
  readonly theme: NonNullable<PaperOptions['theme']>;
  readonly brushes: Readonly<Record<Brush, BrushStyle>>;
  readonly selection: readonly string[];
  readonly canUndo: boolean;
  readonly canRedo: boolean;
}

export interface PaperEvents {
  change: { origin: 'edit' | 'undo' | 'redo'; changes: ChangeSet };
  viewport: Viewport;
  state: PaperState;
  error: PaperError;
}

export interface PaperController {
  getDocument(): PaperDocument;
  loadDocument(document: PaperDocument, viewport?: Viewport): void;
  applyExternal(changes: ChangeSet): void;
  getState(): PaperState;
  setTool(tool: Tool): void;
  getBrush(brush: Brush): BrushStyle;
  setBrush(brush: Brush, style: Partial<BrushStyle>): void;
  setGuide(guide: Guide): void;
  setFingerDrawing(enabled: boolean): void;
  setPalmRejection(enabled: boolean): void;
  setDisplayPalette(palette: DisplayPalette | null): void;
  setReadOnly(enabled: boolean): void;
  setTheme(theme: NonNullable<PaperOptions['theme']>): void;
  getViewport(): Viewport;
  setViewport(viewport: Viewport): void;
  fitToContent(): void;
  select(ids: readonly string[]): void;
  moveSelection(dx: number, dy: number): void;
  deleteSelection(): void;
  cancelGesture(): void;
  undo(): boolean;
  redo(): boolean;
  on<K extends keyof PaperEvents>(name: K, handler: (value: PaperEvents[K]) => void): () => void;
  destroy(): void;
}
