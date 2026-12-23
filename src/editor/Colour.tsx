import { palettes } from '@dopamindlabs/writer-paper/drawing';
import { ColourPanel } from '../workspace/panels/ColourPanel';
import type { Workspace } from './useWorkspace';

export function Colour({w}:{w:Workspace}) {
  return <ColourPanel colour={w.settings.ink.colour} previous={w.previous} onChange={w.colour}
    recent={[...new Set([w.previous,...w.recent])]} palettes={w.doc.palettes.length?w.doc.palettes:palettes}
    onPalettes={list=>w.edit(doc=>{doc.palettes=list;})}
    onPick={()=>{w.dropper(true);w.close();}} onClose={w.close}/>;
}
