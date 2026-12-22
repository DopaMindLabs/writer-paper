import {useEffect, useState} from 'react';
import {FocusBar} from './bars/FocusBar';
import {Action} from './controls/Action';
import {Modal} from './controls/Modal';
import {Window} from './controls/Window';
import type {FocusPlan} from './windows/FocusWindow';

export function FocusSession({plan,end,busy}:{plan:FocusPlan; end:()=>void; busy:boolean}) {
  const [minutes, extend] = useState(plan.minutes);
  const [since, restart] = useState(Date.now);
  const [progress, update] = useState(0);
  useEffect(() => {
    if (!minutes) return;
    const id = setInterval(() => update(Math.min(1,(Date.now()-since)/(60000*minutes))),1000);
    return () => clearInterval(id);
  },[minutes,since]);
  return <>
    <FocusBar goal={plan.goal} progress={minutes && plan.showTime ? progress : undefined} onEnd={end}/>
    {progress===1 && !busy && <Modal label="Time is up" onClose={end}>
      <Window title={minutes+' minutes done'} onClose={end}>
        <div className="flex gap-2 p-4">
          <Action onClick={() => {extend(10);restart(Date.now());update(0);}}>10 more min</Action>
          <Action onClick={end}>Stop here</Action>
          <Action onClick={end}>Take a break</Action>
        </div>
      </Window>
    </Modal>}
  </>;
}
