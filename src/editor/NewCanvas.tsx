import {useState} from 'react';
import {newCanvas,paperSize} from '@dopamindlabs/writer-paper/drawing';
import {page} from '../app/pages';
import {openCanvas} from './preferences';
import {Choices} from './Choices';
import {PaperOptions} from './PaperOptions';
import type {Workspace} from './useWorkspace';

const backgrounds={White:'#ffffff',Cream:'#fff9e8',Black:'#111111',Clear:'transparent'};
const sizes=['screen','square','4K','A4','A5','postcard','journal'] as const;

export function NewCanvas({w}:{w:Workspace}) {
  const [dimensions,resize]=useState([1200,900]);
  const [unit,change]=useState('px');
  const [dpi,resolve]=useState(300);
  const [paper,update]=useState(w.prefs.paper);
  const [colour,set]=useState<keyof typeof backgrounds>('White');
  const [kind,pick]=useState('Drawing');
  const [width,height]=dimensions.map(n=>Math.round(unit==='px'?n:n*dpi/25.4));
  const ok=[width,height].every(n=>n>0 && n<=16384) && dpi>=1 && dpi<=9600;
  function create() {
    const doc=newCanvas({width,height,dpi,paper,background:backgrounds[colour]});
    const flipbook=kind==='Flipbook';
    w.close();
    w.props.select({...page('Untitled',flipbook?doc:openCanvas(doc,w.prefs,w.storage)),flipbook});
  }
  return <>
    <Choices name="Canvas type" items={['Drawing','Flipbook']} value={kind} set={pick}/>
    <div className="choices">{sizes.map(name=>{
      const size=paperSize(name,Math.max(dpi,1));
      return <button key={name} onClick={()=>{change('px');resize([size.width,size.height]);}}>
        {name[0].toUpperCase()+name.slice(1)} {size.width} × {size.height}
      </button>;
    })}</div>
    <div className="choices">
      {['Portrait','Landscape'].map((name,i)=><button key={name} aria-pressed={i===Number(width>=height)}
        onClick={()=>resize([...dimensions].sort((a,b)=>i?b-a:a-b))}>{name}</button>)}
      <select aria-label="Unit" value={unit} onChange={e=>change(e.target.value)}><option>px</option><option>mm</option></select>
    </div>
    {['Width','Height'].map((label,i)=><label key={label}>{label}<input type="number" value={dimensions[i]}
      onChange={e=>resize(dimensions.with(i,Number(e.target.value)))}/></label>)}
    <label>Resolution (dpi)<input type="number" value={dpi} onChange={e=>resolve(Number(e.target.value))}/></label>
    <Choices name="Background" items={Object.keys(backgrounds) as (keyof typeof backgrounds)[]} value={colour} set={set}/>
    <p>{ok?width+' × '+height+' px':'Choose sizes up to 16,384 px and a resolution of 1–9,600 dpi.'}</p>
    <PaperOptions paper={paper} set={update}/>
    <div className="choices">
      <button onClick={w.close}>Cancel</button>
      <button className="primary" onClick={create} disabled={!ok}>Create</button>
    </div>
  </>;
}
