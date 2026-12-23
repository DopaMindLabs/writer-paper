import { useState } from 'react';
import { brush, type BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import { Choices } from './Choices';
import { Range } from './Range';
import { Toggle } from './Toggle';
import { presets } from './brushes';
import type { Workspace } from './useWorkspace';

const fields=[
  ['Size','width',1,100],['Rotation','angle',0,360],['Flow','flow',0,1],['Hardness','hardness',0,1],
  ['Spacing','spacing',0.01,4],['Roundness','roundness',0.01,1],['Opacity','opacity',0,1],
] as const;
const tips={Round:'round',Flat:'flat',Bristle:'bristle',Speckle:'speckle',Glow:'glow',Smudge:'smudge'} as const;
const patterns={None:'none',Grain:'grain',Wood:'wood',Canvas:'canvas',Plaster:'plaster'} as const;

function pressure(w:Workspace) {
  const b=w.settings.ink;
  return <>
    {(['size','flow','opacity'] as const).map(key=>
      <Toggle key={key} name={key[0].toUpperCase()+key.slice(1)} on={b.pressure[key][0]!==1}
        set={on=>w.change({pressure:{...b.pressure,[key]:on?[0.2,0.65,1]:[1,1]}})}/>)}
    <Toggle name="Tilt widens the stroke" on={b.tilt} set={tilt=>w.change({tilt})}/>
    <Toggle name="Barrel turn rotates the brush" on={b.twist} set={twist=>w.change({twist})}/>
  </>;
}

function shape(w:Workspace) {
  const b=w.settings.ink;
  return <>
    <div className="choices">{Object.entries(tips).map(([name,tip])=>
      <button key={name} onClick={()=>w.change({tip})} aria-pressed={b.tip===tip}>{name}</button>)}</div>
    {fields.map(([name,key,min,max])=><Range key={key} name={name} value={b[key]} min={min} max={max}
      step={max>4?0.5:0.01} set={n=>w.change({[key]:n})}/>)}
    <Toggle name="Turn with the stroke" on={b.follow} set={follow=>w.change({follow})}/>
  </>;
}

function texture(w:Workspace) {
  const b=w.settings.ink;
  return <>
    <div className="choices">{Object.entries(patterns).map(([name,texture])=>
      <button key={name} onClick={()=>w.change({texture})} aria-pressed={b.texture===texture}>{name}</button>)}</div>
    <Range name="Scale" min={0.1} max={10} step={0.1} value={b.scale} set={scale=>w.change({scale})}/>
    <Range name="Depth" value={b.depth*100} set={n=>w.change({depth:n/100})}/>
    <Toggle name="Invert texture" on={b.invert} set={invert=>w.change({invert})}/>
  </>;
}

function variation(w:Workspace) {
  const v=w.settings.ink.variation;
  return (Object.keys(v) as (keyof BrushPreset['variation'])[]).map(key=>
    <Range key={key} name={key[0].toUpperCase()+key.slice(1)} value={v[key]*100}
      set={n=>w.change({variation:{...v,[key]:n/100}})}/>);
}

const tabs={Shape:shape,Texture:texture,Pen:pressure,Variation:variation};
export function BrushSettings({w}:{w:Workspace}) {
  const [tab,set]=useState<keyof typeof tabs>('Shape');
  const ink=w.settings.ink;
  function reset() {
    const original=[...presets,...w.doc.brushes].find(b=>b.name===ink.name);
    w.change({...original??brush('pen'),colour:ink.colour});
  }
  return <>
    <Choices name="Brush settings" items={Object.keys(tabs) as (keyof typeof tabs)[]} value={tab} set={set}/>
    {tabs[tab](w)}
    <div className="choices">
      <button onClick={reset}>Reset</button>
      <button disabled={w.doc.brushes.length>=256} onClick={()=>{
        w.edit(draft=>draft.brushes.push({...ink,name:'Brush '+(draft.brushes.length+1)}));
        w.open('brushes');
      }}>Duplicate</button>
    </div>
  </>;
}
