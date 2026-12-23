import {useState} from 'react';
import type {Workspace} from './useWorkspace';
import {Choices} from './Choices';
import {Range} from './Range';

const controls=[
  ['hue','Hue',180],['saturation','Saturation',1],['lightness','Lightness',1],['brightness','Brightness',1],
  ['contrast','Contrast',1],['blur','Blur',64],['sharpen','Sharpen',1],
] as const;
const regions={Shadows:'shadows',Midtones:'midtones',Highlights:'highlights'} as const;
export function Adjust({w}:{w:Workspace}) {
  const [tone,set]=useState<keyof typeof regions>('Midtones');
  const current=w.adjust ?? w.layer.adjust ?? {};
  const balance=current[regions[tone]] ?? [0,0,0];
  return <>
    <div className="choices">
      <button onClick={()=>w.compare({})}>Reset</button>
      <button onClick={w.close}>Cancel</button>
      <button className="primary" onClick={()=>{
        w.edit(draft=>{draft.frames[w.frame].layers[w.active].adjust=current;});
        w.close();
      }}>Apply</button>
    </div>
    {controls.map(([key,name,range])=><Range key={key} name={name} value={(current[key]??0)*100/range}
      min={key==='blur'||key==='sharpen'?0:-100} set={n=>w.compare({...current,[key]:n*range/100})}/>)}
    <Choices name="Tones" items={['Shadows','Midtones','Highlights'] as const} value={tone} set={set}/>
    {['Cyan to red','Magenta to green','Yellow to blue'].map((name,i)=>
      <Range key={name} name={name} min={-100} value={balance[i]*100}
        set={n=>w.compare({...current,[regions[tone]]:balance.with(i,n/100)})}/>)}
    <div className="choices">
      <button aria-pressed={!!current.greyscale} onClick={()=>w.compare({...current,greyscale:!current.greyscale})}>Greyscale</button>
      <button aria-pressed={!!current.invert} onClick={()=>w.compare({...current,invert:!current.invert})}>Invert</button>
    </div>
  </>;
}
