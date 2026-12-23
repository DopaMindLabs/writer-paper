import { useState } from 'react';
import { GuidesPanel } from '../workspace/panels/GuidesPanel';
import { Field } from '../workspace/controls/Field';
import { Action } from '../workspace/controls/Action';
import { Window } from '../workspace/controls/Window';
import { longestSide } from '../workspace/windows/canvasPresets';
import type { Workspace } from './useWorkspace';

export const CanvasDetails = ({w}:{readonly w:Workspace}) => {
  const {item,select}=w.props;
  const [title,rename]=useState(item.title);
  const [width,setWidth]=useState(w.doc.width);
  const [height,setHeight]=useState(w.doc.height);
  const [paper,setPaper]=useState(w.doc.paper);
  const naming=w.panel==='rename';
  const valid=[width,height].every(side=>Number.isInteger(side) && side>0 && side<=longestSide);
  const apply=()=>{
    if (naming) select({...item,title:title.trim()});
    else w.edit(doc=>{ doc.width=width; doc.height=height; doc.paper=paper; });
    w.close();
  };
  return <Window title={naming?'Rename':'Canvas size'} onClose={w.close}
    footer={<Action kind="primary" disabled={!valid} onClick={apply}>Apply</Action>}>
    <div className="panel-body">
      {naming ? <Field label="Name" value={title} maxLength={80} onChange={rename}/> : <>
        <Field label="Width" type="number" min={1} max={longestSide} value={width} unit="px" onChange={v=>setWidth(Number(v))}/>
        <Field label="Height" type="number" min={1} max={longestSide} value={height} unit="px" onChange={v=>setHeight(Number(v))}/>
        <details>
          <summary>Paper settings</summary>
          <GuidesPanel paper={paper} dpi={w.doc.dpi} onPaper={setPaper}/>
        </details>
      </>}
    </div>
  </Window>;
};
