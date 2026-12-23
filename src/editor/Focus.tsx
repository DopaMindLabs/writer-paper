import {useState} from 'react';
import {Choices} from './Choices';
import {Toggle} from './Toggle';
import type { Workspace } from './useWorkspace';

export function Focus({w}:{w:Workspace}) {
  const [goal,write]=useState('');
  const [time,limit]=useState('No limit');
  const [tools,keep]=useState(['Brush','Eraser','Colour','Undo']);
  const [showTime,show]=useState(true);
  const [fadeLayers,fade]=useState(false);
  return <>
    <label>One thing to draw<input value={goal} maxLength={120} onChange={e=>write(e.target.value)}/></label>
    <Choices name="Duration" items={['No limit','5 min','15 min','30 min','60 min']} value={time} set={limit}/>
    <Choices name="Tools to keep" items={['Brush','Eraser','Select','Layers','Colour','Undo']} value={tools}
      set={name=>keep(tools.includes(name)?tools.filter(id=>id!==name):[...tools,name])}/>
    <Toggle name="Fade the other layers" on={fadeLayers} set={fade}/>
    <Toggle name="Show time" on={showTime} set={show}/>
    <button className="primary" onClick={()=>{
      w.concentrate({goal,minutes:parseInt(time,10)||0,tools,showTime,fadeLayers});
      w.start(false);
      w.tool('brush');
      w.close();
    }}>Start</button>
  </>;
}
