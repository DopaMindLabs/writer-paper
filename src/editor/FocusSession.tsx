import {useEffect, useState} from 'react';
import {Panel} from './Panel';
import type {FocusPlan} from './tools';

export function FocusSession({plan,end,busy}:{plan:FocusPlan; end:()=>void; busy:boolean}) {
  const [minutes, extend] = useState(plan.minutes);
  const [since, restart] = useState(Date.now);
  const [progress, update] = useState(0);
  useEffect(() => {
    if (!minutes) return;
    const id = setInterval(() => update(Math.min(1,(Date.now()-since)/(60000*minutes))),1000);
    return () => clearInterval(id);
  },[minutes,since]);
  return <header className="session">
    <strong>{plan.goal}</strong>
    {minutes>0 && plan.showTime && <progress aria-label="Time elapsed" max={1} value={progress}/>}
    <button onClick={end}>End focus</button>
    {progress===1 && !busy && <Panel name="Time is up" title={minutes+' minutes done'} close={end}>
      <button onClick={()=>{extend(10);restart(Date.now());update(0);}}>10 more min</button>
      <button onClick={end}>Stop here</button>
      <button onClick={end}>Take a break</button>
    </Panel>}
  </header>;
}
