import { addMarks, select } from '@dopamindlabs/writer-paper/drawing';
import { ClipboardPaste, SquaresUnite, SquaresSubtract } from '@dopamindlabs/writer-ui/icons';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { OptionBar } from './OptionBar';
import { hasOption } from '@/shared/utils/options';
import { modes, type OptionSet } from '@/editor/tools';
import { changeOption, revise } from '@/editor/gestures';
import type { Workspace } from '@/editor/useWorkspace';

const option = (w: Workspace, set: OptionSet, name: string) => {
  const {settings, frame, active, ids} = w;
  if (name === 'Add picture') return w.open('picture');
  if (name === 'Invert') return w.select(select(w.layer,{mode:'invert',existing:ids}));
  if (name === 'Done') return w.select([]);
  const activeSet = set === 'transform' && name.endsWith('selection') ? 'select' : set;
  if (activeSet !== 'transform') {
    w.set({mode:changeOption(settings,activeSet,name)});
    return;
  }
  if (w.layer.locked || ids.some(id => w.layer.marks[id].locked)) return w.report('Unlock the selection to edit it.');
  w.edit(doc => {
    const copied = revise(doc,doc.frames[frame].layers[active],{ids,action:name});
    if (copied) w.copy(copied);
  });
};

const canPaste = (w:Workspace) => w.settings.tool === 'select' && w.clipboard.length > 0 && !w.layer.locked;

export const CanvasOptions = ({w}: {readonly w:Workspace}) => {
  const {settings:s, frame, active} = w;
  const tool = s.tool;
  if (!hasOption(modes, tool)) return null;
  const set = tool === 'select' && w.ids.length && s.mode.select.length === 1 ? 'transform' : tool;
  return <OptionBar label="Tool options" className="tool-options" set={set} pressed={s.mode[set]}
    onOption={name => option(w,set,name)}>
    {(tool === 'text' || tool === 'annotate') && <input className="w-36 border-b border-rule px-2"
      aria-label="Text to place" placeholder="Type here" value={s.text} maxLength={8192}
      onChange={event => w.set({text:event.target.value})}/>}
    {tool === 'text' && <>
      <select aria-label="Typeface" value={s.font} onChange={e => w.set({font:e.target.value})}>
        <option>Geist</option><option>Source Serif 4</option><option>Caveat</option>
      </select>
      <input type="number" aria-label="Font size" min={1} max={512} value={s.size} className="w-14"
        onChange={event => w.set({size:Math.min(512,Math.max(1,Number(event.target.value)))})}/>
    </>}
    {tool === 'fill' && s.mode.fill[0] !== 'Flat colour' &&
      <input aria-label="End colour" type="color" value={s.secondary} onChange={event => w.set({secondary:event.target.value})}/>}
    {set === 'transform' && <>
      <IconButton variant="tool" icon={SquaresUnite} label="Add to selection" onClick={()=>option(w,set,'Add to selection')}/>
      <IconButton variant="tool" icon={SquaresSubtract} label="Take from selection" onClick={()=>option(w,set,'Take from selection')}/>
    </>}
    {canPaste(w) && <IconButton variant="tool" icon={ClipboardPaste} label="Paste"
      onClick={() => w.edit(draft => addMarks(draft.frames[frame].layers[active],w.clipboard))}/>}
  </OptionBar>;
};
