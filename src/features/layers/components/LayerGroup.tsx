import { useState } from 'react';
import { Action } from '@/shared/components/controls/Action';
import { Field } from '@/shared/components/controls/Field';

interface Props {
  group?:string;
  onChange:(value:string|undefined)=>void;
}

export function LayerGroup({group,onChange}:Props) {
  const [value,set]=useState(group ?? '');
  return <form className="flex flex-none flex-wrap items-end gap-2 border-b border-rule p-3"
    onSubmit={event=>{event.preventDefault();onChange(value.trim());}}>
    <Field autoFocus className="min-w-0 flex-1" label="Group name" value={value} maxLength={80} onChange={set}/>
    <Action type="submit" kind="primary" disabled={!value.trim()}>Apply</Action>
    {group && <Action kind="bare" onClick={()=>onChange(undefined)}>Remove from group</Action>}
  </form>;
}
