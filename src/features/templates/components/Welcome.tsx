import { ChevronRight, Shuffle } from '@dopamindlabs/writer-ui/icons';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Action } from '@/shared/components/controls/Action';

export interface WelcomeProps {
  onShuffle?: () => void;
  onBlank: () => void;
  onTrace: () => void;
  onScan: () => void;
  onSample: () => void;
  phone?: boolean;
}

/** The drawing stays live above the prompt, including on the very first visit. */
export function Welcome({onShuffle,onBlank,onTrace,onScan,onSample,phone}:WelcomeProps) {
  const actions = [
    ['Blank canvas',onBlank], ['Trace a picture',onTrace], ['Scan a sketch',onScan], ['See a sample',onSample],
  ] as const;
  return <div className="welcome" data-phone={phone}>
    <header>
      <h1 className="title">Draw the other half</h1>
      {onShuffle && <IconButton variant="tool" icon={Shuffle} label="Another drawing" onClick={onShuffle}/>}
    </header>
    <div>{actions.map(([label,run])=>
      <Action key={label} onClick={run} kind={phone?'bare':'secondary'}>
        {label}{phone && <ChevronRight className="size-4 text-ink-3" aria-hidden="true"/>}
      </Action>)}</div>
  </div>;
}
