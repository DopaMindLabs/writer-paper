import type * as React from 'react';
import type {
  Viewport,
  PaperState,
  PaperError,
  Guide,
  PaperController,
  PaperEvents,
  PaperOptions,
  Tool,
} from '../index.js';
export interface PaperProps extends Omit<PaperOptions, 'container'> {
  ref?: React.Ref<PaperController>;
  children?: React.ReactNode;
  onChange?: (event: PaperEvents['change']) => void;
  onViewport?: (viewport: Viewport) => void;
  onState?: (state: PaperState) => void;
  onError?: (error: PaperError) => void;
}

export type ToolbarAction =
  | Tool
  | Guide
  | 'undo'
  | 'redo'
  | 'fit'
  | 'resetZoom'
  | 'color'
  | 'width'
  | 'opacity'
  | 'fingerDrawing'
  | 'deleteSelection';

export interface PaperToolbarProps {
  labels?: Partial<Record<ToolbarAction, string>>;
}
