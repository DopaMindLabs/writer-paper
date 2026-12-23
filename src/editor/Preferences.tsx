import {useState} from 'react';
import {ArrowUp,Plus,Minus} from 'lucide-react';
import {gestures,gestureActions,openings} from './preferences';
import {Choices} from './Choices';
import {Toggle} from './Toggle';
import {ToolButton} from './ToolButton';
import {PaperOptions} from './PaperOptions';
import {allTools, type ToolId} from './tools';
import type {Workspace} from './useWorkspace';

function tools(w:Workspace) {
  const {prefs,preferences}=w;
  // Move and Layers have permanent buttons outside the customisable tools.
  const available=(Object.keys(allTools) as ToolId[]).filter(key=>key!=='layers' && key!=='hand');
  const list=prefs.tools.filter(key=>available.some(id=>id===key));
  const spare=available.filter(key=>!list.includes(key));
  return <>
    <Choices name="Drawing hand" value={prefs.hand} items={['Left','Right'] as const} set={hand=>preferences({hand})}/>
    <Toggle name="Hide while drawing" on={prefs.hideWhileDrawing} set={hideWhileDrawing=>preferences({hideWhileDrawing})}/>
    <ul className="layer-list">{[...list,...spare].map((id,i)=>{
      const label=allTools[id].label;
      return <li key={id}><span className="flex-1">{label}</span>
        {i>=list.length ? <ToolButton name={'Add '+label} icon={Plus} onClick={()=>preferences({tools:[...list,id]})}/> : <>
          {i>0 && <ToolButton name={'Move '+label+' earlier'} icon={ArrowUp}
            onClick={()=>preferences({tools:list.with(i-1,id).with(i,list[i-1])})}/>}
          <ToolButton name={'Remove '+label} icon={Minus} disabled={list.length===1}
            onClick={()=>preferences({tools:list.filter(key=>key!==id)})}/>
        </>}
      </li>;
    })}</ul>
  </>;
}
function touch(w:Workspace) {
  const {prefs,preferences}=w;
  return <>
    <Toggle name="Show brush outline" on={prefs.brushOutline} set={brushOutline=>preferences({brushOutline})}/>
    <Toggle name="Draw with the pen only" on={prefs.penOnly} set={penOnly=>preferences({penOnly})}/>
    {gestures.map(key=><label key={key}>{key}
      <select value={prefs.gestures[key]} onChange={e=>preferences({gestures:{...prefs.gestures,[key]:e.target.value}})}>
        {gestureActions.map(name=><option key={name}>{name}</option>)}
      </select>
    </label>)}
  </>;
}

export function Preferences({w}:{w:Workspace}) {
  const [tab,set]=useState('Canvas');
  return <>
    <Choices name="Preferences" items={['Canvas','Buttons and menus','Pen and touch']} value={tab} set={set}/>
    {tab==='Canvas' && <>
      <PaperOptions paper={w.prefs.paper} set={paper=>w.preferences({paper})}/>
      <h3>New canvases open with</h3>
      <Choices name="Starter" items={openings} value={w.prefs.opensWith} set={opensWith=>w.preferences({opensWith})}/>
    </>}
    {tab==='Buttons and menus' && tools(w)}
    {tab==='Pen and touch' && touch(w)}
  </>;
}
