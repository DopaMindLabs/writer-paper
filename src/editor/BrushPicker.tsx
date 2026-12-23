import { useState } from 'react';
import { chooseBrush, families, presets, title } from './brushes';
import { Range } from './Range';
import { Choices } from './Choices';
import { Toggle } from './Toggle';
import type { Workspace } from './useWorkspace';

const modes={'Freehand':'freehand',Steady:'steady','Tidy shapes':'tidy'} as const;

export function BrushPicker({w}:{w:Workspace}) {
  const [group,select]=useState('All');
  const [query,search]=useState<string|null>(null);
  const {stroke,ink}=w.settings;
  const items=group==='My brushes'?w.doc.brushes:presets.filter(b=>
    group==='All'||families[group].some(name=>name===b.name));
  const shown=query ? [...presets,...w.doc.brushes].filter(b=>title(b.name).toLowerCase().includes(query.toLowerCase())):items;
  return <>
    <div className="choices">
      <button onClick={()=>search(query===null?'':null)}>Find a brush</button>
      <button onClick={()=>w.open('editor')}>Edit {title(ink.name)}</button>
    </div>
    {query!==null && <input type="search" aria-label="Search brushes" value={query} onChange={e=>search(e.target.value)}/>}
    <Choices name="Brush sets" items={['All',...Object.keys(families),'My brushes']} value={group} set={name=>{select(name); search(null);}}/>
    <div className="brush-list">{shown.map((b,i)=>
      <button key={i} aria-pressed={ink.name===b.name} onClick={()=>chooseBrush(w,b)}>{title(b.name)}</button>)}
      {!shown.length && <p>No brush by that name. Try another search or duplicate a brush.</p>}
    </div>
    <div className="choices">{Object.entries(modes).map(([name,mode])=><button key={mode}
      aria-pressed={stroke.mode===mode} onClick={()=>w.set({stroke:{...stroke,mode}})}>{name}</button>)}
      <button aria-pressed={stroke.snapAngles} onClick={()=>w.set({stroke:{...stroke,snapAngles:!stroke.snapAngles}})}>Snap angles</button>
    </div>
    <Range name="Steadiness" value={stroke.steadiness} set={steadiness=>w.set({stroke:{...stroke,steadiness}})}/>
    <Toggle name="Draw with the pen only" on={w.prefs.penOnly} set={penOnly=>w.preferences({penOnly})}/>
  </>;
}
