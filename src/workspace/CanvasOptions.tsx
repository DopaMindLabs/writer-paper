import { addMarks, select } from '@dopamindlabs/writer-paper/drawing';
import { OptionBar } from './bars/OptionBar';
import { optionSets, type OptionSet } from './bars/optionSets';
import { Choice } from './controls/Choice';
import { Action } from './controls/Action';
import { changeOption, revise } from './gestures';
import type { Workspace } from './useWorkspace';

function option(w: Workspace, set: OptionSet, name: string) {
  const {settings, frame, active, ids} = w;
  if (name === 'Add picture') return w.open('picture');
  if (name === 'Invert') return w.select(select(w.layer,{mode:'invert',existing:ids}));
  if (name === 'Done') return w.select([]);
  if (set === 'transform' && name.endsWith('selection')) set = 'select';
  if (set !== 'transform') {
    w.set({mode:changeOption(settings,set,name)});
    return;
  }
  if (w.layer.locked || ids.some(id => w.layer.marks[id].locked)) return w.report('Unlock the selection to edit it.');
  w.edit(doc => {
    const copied = revise(doc,doc.frames[frame].layers[active],{ids,action:name});
    if (copied) w.copy(copied);
  });
}

function canPaste(w:Workspace) {
  return w.settings.tool === 'select' && w.clipboard.length > 0 && !w.layer.locked;
}

export function CanvasOptions({w}: {w:Workspace}) {
  const {settings:s, frame, active} = w;
  const tool = s.tool;
  if (!(tool in optionSets)) return null;
  const set = tool === 'select' && w.ids.length && s.mode.select.length === 1 ? 'transform' : tool as OptionSet;
  return <OptionBar set={set} label="Tool options" className="options" pressed={s.mode[set]}
    onOption={name => option(w,set,name)}>
    {(tool === 'text' || tool === 'annotate') && <input className="w-36 border-b border-rule px-2"
      aria-label="Text to place" placeholder="Type here" value={s.text} maxLength={8192}
      onChange={event => w.set({text:event.target.value})}/>}
    {tool === 'text' && <>
      <Choice label="Typeface" value={s.font} options={['Geist','Source Serif 4','Caveat']} onChange={font => w.set({font})}/>
      <input type="number" aria-label="Font size" min={1} max={512} value={s.size} className="w-14"
        onChange={event => w.set({size:Math.min(512,Math.max(1,Number(event.target.value)))})}/>
    </>}
    {tool === 'fill' && s.mode.fill[0] !== 'Flat colour' &&
      <input aria-label="End colour" type="color" value={s.secondary} onChange={event => w.set({secondary:event.target.value})}/>}
    {set === 'transform' && ['Add to selection','Take from selection'].map(name =>
      <Action key={name} onClick={() => option(w,set,name)}>{name}</Action>)}
    {canPaste(w) &&
      <Action onClick={() => w.edit(draft => addMarks(draft.frames[frame].layers[active],w.clipboard))}>Paste</Action>}
  </OptionBar>;
}
