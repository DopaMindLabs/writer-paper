import { useState } from 'react';
import { welcomePage, type Batch, type Page, type library } from '@/core/storage/pages';

export type PageSource = { initial: Page[]; store: ReturnType<typeof library> };

// Keep the open canvas mounted behind the gallery until the user leaves or undoes a deletion.
export function usePages({initial,store}:PageSource) {
  const [pages,replace]=useState(initial);
  const [detached,hold]=useState<Page>();
  const [busy,wait]=useState(false);
  const item=detached ?? pages[0];
  const shuffle=()=>{
    const next=welcomePage((item.welcomeVariation ?? 0)+1);
    replace(current=>[next,...current.filter(item=>!item.welcome)]);
  };
  const batch:Batch=async (operation,items)=>{
    wait(true);
    try {
      await store.batch(operation,items);
      const changed=new Map(items.map(p=>[p.id,p]));
      const rest=pages.filter(p=>!changed.has(p.id) && !p.welcome);
      const next=operation==='remove'?rest:[...items,...rest];
      const current=next.find(p=>p.id===item.id);
      hold(current?undefined:item);
      replace(current?[current,...next.filter(p=>p!==current)]:next);
    } finally { wait(false); }
  };
  const leave=()=>{
    if (!pages.length) replace([welcomePage()]);
    hold(undefined);
  };
  return {pages,replace,item,batch,busy,leave,shuffle};
}
