import type { PaperState, PaperController } from '../index.js';
import type { ToolbarAction } from './types.js';
export interface ControlProps {
  api: PaperController;
  s: PaperState;
  t: Record<ToolbarAction, string>;
}
