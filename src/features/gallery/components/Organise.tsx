import { Action } from '@/shared/components/controls/Action';
import { Field } from '@/shared/components/controls/Field';
import {useState} from 'react';
import type {Workspace} from '@/editor/useWorkspace';

export function Organise({w}:{w:Workspace}) {
  const {item,select} = w.props;
  const [album, organise] = useState(item.album ?? '');
  const [tags, tag] = useState(item.tags?.join(', ') ?? '');
  return <>
    <Field label="Album" value={album} maxLength={80} onChange={organise}/>
    <Field label="Tags, separated by commas" value={tags} maxLength={500} onChange={tag}/>
    <Action kind="primary" onClick={()=>{
      const names=tags.split(',').map(t=>t.trim()).filter(Boolean);
      select({...item,album:album.trim(),tags:[...new Map(names.map(t=>[t.toLowerCase(),t])).values()]});
      w.close();
    }}>Apply</Action>
  </>;
}
