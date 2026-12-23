import {useState} from 'react';
import {cylindrical,fromCylindrical,harmony,hex,palettes,rgb,type Palette} from '@dopamindlabs/writer-paper/drawing';
import {Range} from './Range';
import {Choices} from './Choices';
import type {Workspace} from './useWorkspace';

const groups={Near:'near',Opposite:'opposite',Split:'split',Three:'three',Four:'four'} as const;
function swatches(w:Workspace,name:string,colours:string[]) {
  return <div role="group" aria-label={name} className="swatches">
    {colours.map((value,i)=><button type="button" key={i} title={value} aria-label={value} onClick={()=>w.colour(value)}
      style={{background:value}}/>)}
  </div>;
}

function channels(w:Workspace,model:'hsv'|'hsl',simple:boolean) {
  const base=rgb(w.settings.ink.colour);
  const [h,s,l]=cylindrical(base,model);
  return <>
    {simple ? <input aria-label="Ink colour" type="color" value={w.settings.ink.colour} onChange={e=>w.colour(e.target.value)}/>
      : ['Red','Green','Blue'].map((name,i)=><Range key={name} name={name} value={base[i]} max={255}
          set={n=>w.colour(hex([i===0?n:base[0],i===1?n:base[1],i===2?n:base[2]]))}/>)}
    <Range name="Hue" value={h} max={360} set={n=>w.colour(hex(fromCylindrical([n,s,l],model)))}/>
    <Range name="Saturation" value={s*100} set={n=>w.colour(hex(fromCylindrical([h,n/100,l],model)))}/>
    <Range name={simple?'Shade':model==='hsl'?'Lightness':'Brightness'} value={l*100}
      set={n=>w.colour(hex(fromCylindrical([h,s,n/100],model)))}/>
  </>;
}

function paletteList(w:Workspace,favourites:boolean,filter:(value:boolean)=>void) {
  const list=w.doc.palettes.length?w.doc.palettes:palettes;
  const save=(next:Palette[])=>w.edit(doc=>{doc.palettes=next;});
  return <>
    <div className="choices">
      <button disabled={list.length>=256} onClick={()=>{
        save([{name:'Palette '+(list.length+1),colours:[...new Set([w.settings.ink.colour,...w.recent])]},...list]);
        filter(false);
      }}>New palette</button>
      <button aria-pressed={favourites} onClick={()=>filter(!favourites)}>Favourites</button>
    </div>
    {list.map((p,i)=>(!favourites || p.favourite) && <div key={i}>
      <button aria-pressed={!!p.favourite} aria-label={p.favourite?'Remove '+p.name+' from favourites':'Add '+p.name+' to favourites'}
        onClick={()=>save(list.with(i,{...p,favourite:!p.favourite}))}>{p.favourite?'★ ':'☆ '}{p.name}</button>
      {swatches(w,p.name,p.colours)}
    </div>)}
  </>;
}

export function Colour({w}:{w:Workspace}) {
  const [tab,set]=useState('Picker');
  const [mode,change]=useState('HSL');
  const [kind,pick]=useState<keyof typeof groups>('Near');
  const [favourites,filter]=useState(false);
  const colour=w.settings.ink.colour;
  const [draft,write]=useState<string|null>(null);
  function confirm() {
    if (draft && /^#[a-f0-9]{6}$/i.test(draft)) w.colour(draft);
    write(null);
  }
  return <>
    <div className="choices">
      <label>Hex<input className="w-24" value={draft??colour} onBlur={confirm}
        onKeyDown={e=>{if(e.key==='Enter') confirm();}} onChange={e=>write(e.target.value)} maxLength={7}/></label>
      <button onClick={()=>{w.dropper(true);w.close();}}>Pick colour</button>
      <button onClick={()=>w.colour(hex([Math.random()*255,Math.random()*255,Math.random()*255]))}>Random colour</button>
    </div>
    <Choices name="Colour mode" items={['Picker','Sliders','Harmony','Palettes']} value={tab} set={set}/>
    {tab==='Picker' && channels(w,'hsl',true)}
    {tab==='Sliders' && <>
      <Choices name="Colour space" items={['HSL','HSV']} value={mode} set={change}/>
      {channels(w,mode==='HSV'?'hsv':'hsl',false)}
    </>}
    {tab==='Harmony' && <>
      <Choices name="Harmony" items={Object.keys(groups) as (keyof typeof groups)[]} value={kind} set={pick}/>
      {swatches(w,'Related colours',harmony(colour,groups[kind]))}
    </>}
    {tab==='Palettes' && paletteList(w,favourites,filter)}
    <h3>Recent colours</h3>
    {swatches(w,'Recent colours',[...new Set([w.previous,...w.recent])])}
  </>;
}
