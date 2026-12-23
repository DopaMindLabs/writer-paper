import {useState} from 'react';
import {Eye,EyeOff, Ellipsis} from 'lucide-react';
import type {Layer} from '@dopamindlabs/writer-paper/drawing';
import type {Workspace} from './useWorkspace';
import {changeLayer,layerActions} from './layerEdits';
import {ToolButton} from './ToolButton';
import {Range} from './Range';

const blends:Layer['blend'][]=['source-over','multiply','screen','overlay','darken','lighten','soft-light',
  'hard-light','color-burn','color-dodge','difference','exclusion','hue','saturation','color','luminosity'];
const label=(value:string)=>value==='source-over'?'Normal':value[0].toUpperCase()+value.slice(1).replace('-',' ');

export function Layers({w}:{w:Workspace}) {
  const {layer,active}=w;
  const [menu,open]=useState(false);
  const [error,warn]=useState('');
  const layers=w.doc.frames[w.frame].layers;
  function run(action:string) {
    warn('');
    open(false);
    try { changeLayer(w,action); }
    catch {warn('That change is not possible on this layer.');}
  }
  function update(patch:Partial<Layer>,index=active) {
    w.edit(doc=>{Object.assign(doc.frames[w.frame].layers[index],patch);});
    warn('');
  }
  return <>
    <div className="choices">
      <button className="primary" disabled={layers.length>=256} onClick={()=>run('New layer')}>New layer</button>
      <button aria-pressed={layer.locked} onClick={()=>update({locked:!layer.locked})}>Lock layer</button>
      <button aria-pressed={layer.alphaLock} onClick={()=>update({alphaLock:!layer.alphaLock})}>Lock transparency</button>
    </div>
    <label>Blend<select value={label(layer.blend)} disabled={layer.locked}
      onChange={e=>update({blend:blends[e.currentTarget.selectedIndex]})}>
      {blends.map(item=><option key={item}>{label(item)}</option>)}
    </select></label>
    <Range name="Opacity" value={layer.opacity*100} set={n=>update({opacity:n/100})} disabled={layer.locked} unit="%"/>
    {error && <p role="alert">{error}</p>}
    <ul className="layer-list">{layers.map((l,i)=><li key={i}>
      <ToolButton icon={l.visible?Eye:EyeOff} name={(l.visible?'Hide ':'Show ')+l.name}
        onClick={()=>update({visible:!l.visible},i)}/>
      <button aria-pressed={i===active} onClick={()=>{w.pickLayer(i);open(false);}}>{l.name}</button>
      <ToolButton name={l.name+' options'} icon={Ellipsis} onClick={()=>{w.pickLayer(i);open(i!==active || !menu);}}/>
    </li>).reverse()}</ul>
    {menu && <div role="menu" className="choices">{layerActions.map(action=>
      <button key={action} role="menuitem" onClick={()=>run(action)}>{action}</button>)}</div>}
  </>;
}
