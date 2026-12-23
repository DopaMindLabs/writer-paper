import {useState} from 'react';
import type {Workspace} from './useWorkspace';

export function Organise({w}:{w:Workspace}) {
  const {item,select} = w.props;
  const [album, organise] = useState(item.album ?? '');
  const [tags, tag] = useState(item.tags?.join(', ') ?? '');
  return <>
    <label>Album<input value={album} maxLength={80} onChange={e=>organise(e.target.value)}/></label>
    <label>Tags, separated by commas<input value={tags} maxLength={500} onChange={e=>tag(e.target.value)}/></label>
    <button className="primary" onClick={()=>{
      const names=tags.split(',').map(t=>t.trim()).filter(Boolean);
      select({...item,album:album.trim(),tags:[...new Map(names.map(t=>[t.toLowerCase(),t])).values()]});
      w.close();
    }}>Done</button>
  </>;
}
