import { brush, brushNames, type BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import type { Workspace } from './useWorkspace';

export { brushLabel as title } from '../workspace/brushCatalogue';
export const presets = brushNames.filter(id=>!id.endsWith('Eraser')).map(id=>brush(id));
export function chooseBrush(w:Workspace,ink:BrushPreset) {
  w.set({ink:{...ink,colour:w.settings.ink.colour},tool:'brush'});
  if (w.device==='tablet') w.close();
}
