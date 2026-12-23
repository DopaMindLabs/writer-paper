import type {Paper} from '@dopamindlabs/writer-paper/drawing';
import {Range} from './Range';
import {Choices} from './Choices';
import {Toggle} from './Toggle';

const styles={Blank:'blank',Ruled:'ruled',Grid:'grid',Dots:'dots'} as const;
const lines={Grey:'#89969e',Blue:'#537dad',Green:'#36836d',Red:'#b95548'} as const;
export function PaperOptions({paper,set}:{paper:Paper;set:(next:Paper)=>void}) {
  function change(patch:Partial<Paper>) { set({...paper,...patch}); }
  return <>
    <Choices name="Paper style" items={Object.keys(styles) as (keyof typeof styles)[]}
      value={Object.keys(styles).find(key=>key.toLowerCase()===paper.style)??''} set={key=>change({style:styles[key]})}/>
    <div className="choices">{Object.entries(lines).map(([name,colour])=>
      <button key={name} aria-pressed={colour===paper.colour} onClick={()=>change({colour})}>{name} lines</button>)}</div>
    <Range name="Spacing" min={4} max={128} value={paper.spacing} set={spacing=>change({spacing})} unit=" px"/>
    <Range name="Strength" unit="%" value={paper.strength*100} set={n=>change({strength:n/100})}/>
    <Toggle name="Scale with the canvas" on={paper.scale} set={scale=>change({scale})}/>
    <Toggle name="Snap to the lines" on={paper.snap} set={snap=>change({snap})}/>
    <Toggle name="Show in exports" on={paper.includeInExport} set={includeInExport=>change({includeInExport})}/>
  </>;
}
