import { Fragment, useState } from 'react';
import { Eye, EyeOff, FolderOpen } from '@dopamindlabs/writer-ui/icons';
import { updateGroup } from '@dopamindlabs/writer-paper/drawing';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { LayerRow } from './LayerRow';
import type { LayersPanelProps } from './LayersPanel';

interface Props extends Pick<LayersPanelProps,'drawing'|'onEdit'|'onSelect'|'selected'> {
  frame:number;
  menu:boolean;
  openMenu:(open:boolean)=>void;
}

export function LayerList({drawing,onEdit,frame,onSelect,selected,menu,openMenu}:Props) {
  const {layers}=drawing.frames[frame];
  const [last,remember]=useState('#ffffff');
  const opaque=drawing.background!=='transparent';
  const colour=opaque?drawing.background:last;
  function background(value:string) {
    if (opaque) remember(colour);
    onEdit(draft=>{draft.background=value;});
  }
  function folder(group:string) {
    const visible=layers.some(layer=>layer.group===group && layer.visible);
    return <li className="flex items-center gap-2.5 pr-2 pl-3 text-ink-2">
      <span className="grid w-12 place-items-center"><FolderOpen aria-hidden="true" className="size-[var(--glyph)]"/></span>
      <span className="min-w-0 flex-1 truncate">{group}</span>
      <IconButton variant="tool" icon={visible?Eye:EyeOff} label={(visible?'Hide group ':'Show group ')+group}
        onClick={()=>onEdit(draft=>updateGroup(draft.frames[frame],group,{visible:!visible}))}/>
    </li>;
  }
  return <ul aria-label="Layers, front to back" className="layer-list min-h-0 flex-1 overflow-y-auto py-1.5">
    {layers.map((_,i)=>layers.length-1-i).map(index=>{
      const layer=layers[index];
      return <Fragment key={index}>
        {layer.group && layer.group!==layers[index+1]?.group && folder(layer.group)}
        <LayerRow {...{drawing,index,frame}} selected={index===selected} menuOpen={menu}
          onSelect={()=>{openMenu(false);onSelect(index);}}
          onVisible={()=>onEdit(draft=>{draft.frames[frame].layers[index].visible=!layer.visible;})}
          onMenu={()=>{onSelect(index);openMenu(index!==selected || !menu);}}/>
      </Fragment>;
    })}
    <li className="flex items-center gap-2.5 pr-2 pl-3 text-ink-2">
      <label className="flex min-h-[var(--hit)] flex-1 cursor-pointer items-center gap-2.5">
        <span className="h-[34px] w-12 border border-rule" style={{background:opaque?colour:'var(--check)'}}/>
        <span className="flex-1">Background</span>
        <input type="color" aria-label="Background colour" value={colour} className="size-5 cursor-pointer"
          onChange={event=>background(event.target.value)}/>
      </label>
      <IconButton variant="tool" icon={opaque?Eye:EyeOff} label={opaque?'Hide background':'Show background'}
        onClick={()=>background(opaque?'transparent':last)}/>
    </li>
  </ul>;
}
