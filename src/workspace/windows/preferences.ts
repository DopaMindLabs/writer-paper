import type { Paper } from '@dopamindlabs/writer-paper/drawing';
import type { ToolId } from '../tools';

export const openings = ['Last one used', 'Squiggle', 'Blot', 'Other half', 'Nothing'] as const;
export const gestures = ['Two-finger tap', 'Three-finger tap', 'Touch and hold', 'Pen double tap', 'Pen button'] as const;
export const gestureActions = ['Nothing', 'Undo', 'Redo', 'Pick colour', 'Eraser', 'Quick menu'] as const;

export interface PaperPreferences {
  paper: Paper;
  opensWith: (typeof openings)[number];
  penOnly: boolean;
  brushOutline: boolean;
  gestures: Record<(typeof gestures)[number], (typeof gestureActions)[number]>;
  hand: 'Left' | 'Right';
  tools: readonly ToolId[];
  hideWhileDrawing: boolean;
}

export interface PreferenceSectionProps {
  value: PaperPreferences;
  onChange: (fields: Partial<PaperPreferences>) => void;
}
