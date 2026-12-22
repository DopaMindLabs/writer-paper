import {useState} from 'react';
import {Field} from './controls/Field';
import {Window} from './controls/Window';
import {Action} from './controls/Action';
import type {Workspace} from './useWorkspace';

export function Organise({w}:{w:Workspace}) {
  const {item,select} = w.props;
  const [album, organise] = useState(item.album ?? '');
  const [tags, tag] = useState(item.tags?.join(', ') ?? '');
  return <Window title={item.title} onClose={w.close} className="w-96 max-w-full" footer={<Action kind="primary" onClick={() => {
    const names = tags.split(',').map(t => t.trim()).filter(Boolean);
    select({...item,album:album.trim(),tags:[...new Map(names.map(t => [t.toLowerCase(),t])).values()]});
    w.close();
  }}>Done</Action>}>
    <div className="space-y-4 p-5">
      <Field label="Album" value={album} maxLength={80} onChange={organise}/>
      <Field label="Tags, separated by commas" value={tags} maxLength={500} onChange={tag}/>
    </div>
  </Window>;
}
