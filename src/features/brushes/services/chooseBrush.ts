import type { BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import type { Workspace } from '@/editor/useWorkspace';

export function chooseBrush(w:Workspace,ink:BrushPreset) {
  w.set({ink:{...ink,colour:w.settings.ink.colour},tool:'brush'});
  if (w.device==='tablet') w.close();
}
