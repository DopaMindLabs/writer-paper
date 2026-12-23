import { brush, brushNames, type BrushName, type BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import type { Workspace } from './useWorkspace';

export const title = (name:string) => {
  if (name==='graphite') return 'Graphite 2B';
  if (name==='fountain') return 'Fountain pen';
  if (name==='technical') return 'Technical pen';
  return name[0].toUpperCase()+name.slice(1).replace(/[A-Z]/g,c => ' '+c.toLowerCase());
};
export const families:Record<string,BrushName[]> = {
  Pencils:['graphite','softPencil'], Pens:['pen','technical','fountain','ballpoint'], Markers:['marker','highlighter'],
  Paint:['watercolour','bristle','dryCanvas'], Effects:['airbrush','splatter','glow','smudge'],
};

export const presets = brushNames.filter(id=>!id.endsWith('Eraser')).map(id=>brush(id));
export function chooseBrush(w:Workspace,ink:BrushPreset) {
  w.set({ink:{...ink,colour:w.settings.ink.colour},tool:'brush'});
  if (w.device==='tablet') w.close();
}
