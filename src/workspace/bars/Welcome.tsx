import { ChevronRight } from 'lucide-react';
import { Action } from '../controls/Action';

export interface WelcomeProps {
  onBlank: () => void;
  onTrace: () => void;
  onScan: () => void;
  onSample: () => void;
  phone?: boolean;
}

/** The drawing stays live above the prompt, including on the very first visit. */
export function Welcome({onBlank,onTrace,onScan,onSample,phone}:WelcomeProps) {
  const actions = [
    ['Blank canvas',onBlank], ['Trace a picture',onTrace], ['Scan a sketch',onScan], ['See a sample',onSample],
  ] as const;
  return <div className="welcome" data-phone={phone}>
    <h1 className="title">Draw the other half</h1>
    <div>{actions.map(([label,run])=>
      <Action key={label} onClick={run} kind={phone?'bare':'secondary'}>
        {label}{phone && <ChevronRight className="size-4 text-ink-3" aria-hidden="true"/>}
      </Action>)}</div>
  </div>;
}
