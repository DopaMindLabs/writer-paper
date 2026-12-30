import {useEffect, useState} from 'react';
import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import {FocusBar} from './FocusBar';
import {Panel} from '@/shared/components/controls/Panel';
import type {FocusPlan} from './FocusWindow';

interface Props {
  readonly plan: FocusPlan;
  readonly end: () => void;
  readonly busy: boolean;
}

export const FocusSession = ({plan,end,busy}:Props) => {
  const [minutes, extend] = useState(plan.minutes);
  const [since, restart] = useState(Date.now);
  const [progress, update] = useState(0);
  useEffect(() => {
    if (minutes === null) return;
    const id = setInterval(() => update(Math.min(1,(Date.now()-since)/(60000*minutes))),1000);
    return () => clearInterval(id);
  },[minutes,since]);
  return <>
    <FocusBar goal={plan.goal} progress={minutes !== null && plan.showTime ? progress : undefined} onEnd={end}/>
    {progress===1 && !busy && <Panel name="Time is up" title={minutes+' minutes done'} close={end}>
      <ButtonBase onClick={()=>{extend(10);restart(Date.now());update(0);}}>10 more min</ButtonBase>
      <ButtonBase onClick={end}>Stop here</ButtonBase>
      <ButtonBase onClick={end}>Take a break</ButtonBase>
    </Panel>}
  </>;
};
