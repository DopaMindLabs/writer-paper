import { useState } from 'react';
import { Action } from '@/shared/components/controls/Action';
import { Chips } from '@/shared/components/controls/Chips';
import { Window } from '@/shared/components/controls/Window';
import { layouts, type Layout, type PaperPreferences } from '@/features/settings/data/preferences';

export interface LayoutsWindowProps {
  current: Layout;
  hand: PaperPreferences['hand'];
  onApply: (layout:Layout,hand:PaperPreferences['hand'])=>void;
  onArrange: ()=>void;
  onClose: ()=>void;
}

const picture = (layout:Layout) => {
  const side = layout==='Sketching' || layout==='Painting';
  return <svg viewBox="0 0 136 86" aria-hidden="true" className="mb-2 w-full bg-[var(--desk)]" fill="currentColor">
    {layout==='Minimal' ? <>
      <path d="M4 4h5v5H4zM127 4h5v5h-5z"/>
      <rect x="52" y="74" width="32" height="8"/>
    </> : <>
      <rect width="136" height="9" fill="var(--paper-2)"/>
      <path d="M4 2h18v4H4zM99 2h33v4H99z"/>
      <rect x="24" y="22" width="88" height="44" fill="var(--paper)" stroke="var(--rule)"/>
      {side ? <rect x={layout==='Painting'?124:4} y="17" width="8" height="56"/>
        : <rect x="34" y={layout==='Diagrams'?12:73} width="68" height="8"/>}
      {layout==='Tracing' && <rect x="42" y="62" width="52" height="6" opacity=".5"/>}
      {['Diagrams','Painting'].includes(layout) && <rect x="37" y="74" width="62" height="6" opacity=".4"/>}
    </>}
  </svg>;
};

export const LayoutsWindow = ({current,hand,onApply,onArrange,onClose}:LayoutsWindowProps) => {
  const [layout,choose]=useState(current);
  const [side,swap]=useState(hand);
  return <Window title="Layouts" onClose={onClose} footer={<>
    <Action onClick={onArrange}>Change buttons</Action>
    <Action kind="primary" onClick={()=>onApply(layout,side)}>Use {layout}</Action>
  </>}>
    <div className="overflow-y-auto p-5">
      <div className="mb-5 flex items-center justify-between">Drawing hand
        <Chips label="Drawing hand" options={['Left','Right'] as const} value={side} onChange={swap}/>
      </div>
      <h3 className="title mb-3 text-base">Ready-made</h3>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {layouts.map(name=><button key={name} type="button" aria-pressed={layout===name} aria-current={name===current || undefined}
          className="text-left text-ink-2 aria-pressed:font-medium aria-pressed:text-ink aria-pressed:[&>svg]:outline-2"
          onClick={()=>choose(name)}>{picture(name)}{name}</button>)}
      </div>
    </div>
  </Window>;
};
