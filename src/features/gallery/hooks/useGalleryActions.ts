import { useEffect, useState } from 'react';
import { exportCanvas } from '@/core/storage/files';
import { copyTitle, type Page } from '@/core/storage/pages';
import type { GalleryCommand } from '@/features/gallery/components/GalleryHeader';
import type { DrawingProps } from '@/editor/useWorkspace';

function useDeletion({batch}:DrawingProps, report:(message:string)=>void) {
  const [deleted,remember]=useState<Page[]>([]);
  useEffect(()=>{
    if (!deleted.length) return;
    const timer=setTimeout(()=>remember([]),10000);
    return ()=>clearTimeout(timer);
  },[deleted]);
  const undo=async ()=>{
    try {
      await batch('save',deleted);
      remember([]);
    } catch { report('Could not restore the canvases'); }
  };
  const message=deleted.length===1 ? '“'+(deleted[0].title || 'Untitled')+'” deleted' : deleted.length+' canvases deleted';
  return {remember,undo,message:deleted.length?message:''};
}

export function useGalleryActions(props:DrawingProps) {
  const [error,report]=useState('');
  const [ids,select]=useState<string[]>();
  const [field,edit]=useState<'Tags'|'Move to album'>();
  const [value,change]=useState('');
  const {batch,pages}=props;
  const {remember,undo,message}=useDeletion(props,report);
  const selected=pages.filter(p=>ids?.includes(p.id));
  const stop=()=>{
    select(undefined);
    edit(undefined);
    change('');
  };
  const command=async (name:GalleryCommand)=>{
    report('');
    try {
      if (name==='Delete') {
        await batch('remove',selected);
        remember(selected);
      } else if (name==='Duplicate') {
        await batch('save',selected.map(p=>({...p,id:crypto.randomUUID(),title:copyTitle(p.title),modified:Date.now()})));
      } else if (name==='Export') {
        for (const item of selected) await exportCanvas(item,{format:'paper'});
      } else {
        change('');
        return edit(name);
      }
      stop();
    } catch { report('Could not '+name.toLowerCase()+' the selected canvases'); }
  };
  const apply=async ()=>{
    report('');
    const updated=selected.map(p=>field==='Tags'
      ? {...p,tags:[...new Set([...p.tags??[],value.trim()])]} : {...p,album:value.trim()});
    try {
      await batch('save',updated);
      stop();
    } catch { report('Could not organise the canvases'); }
  };
  return {error,report,undo,message,ids,select,command,field,value,change,apply,stop};
}
