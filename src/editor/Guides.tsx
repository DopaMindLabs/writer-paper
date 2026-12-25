import { useState } from 'react';
import type { DrawingDocument, Ruler } from '@dopamindlabs/writer-paper/drawing';
import { GuidesPanel, type Guide } from '../workspace/panels/GuidesPanel';
import { Chips } from '../workspace/controls/Chips';
import { optionNames } from '../workspace/options';
import type { Workspace } from './useWorkspace';

const modes = { Vertical:'vertical', Horizontal:'horizontal', Both:'both', Radial:'radial' } as const;
const choices = optionNames(modes);

export function rulerFor(name:Exclude<Guide,'Symmetry'>,doc:DrawingDocument):Ruler {
  const at=(x:number,y:number)=>({x:x*doc.width,y:y*doc.height});
  const left=at(0.1,0.5), right=at(0.9,0.5), centre=at(0.5,0.5);
  switch (name) {
    case 'Straight ruler': return {kind:'line',points:[at(0,0.5),at(1,0.5)]};
    case 'Curved ruler': return {kind:'curve',points:[left,at(0.5,0),right]};
    case 'French curve': return {kind:'french',points:[left,at(0.4,0),at(0.6,1),right]};
    case 'Ellipse': return {kind:'ellipse',points:[centre,at(0.8,0.8)]};
    case 'One-point perspective': return {kind:'perspective',points:[centre]};
    case 'Two-point perspective': return {kind:'perspective',points:[left,right]};
    case 'Three-point perspective': return {kind:'perspective',points:[left,right,at(0.5,0.05)]};
    case 'Fisheye perspective': return {kind:'fisheye',points:[centre,right]};
  }
}

export const Guides = ({w}:{readonly w:Workspace}) => {
  const {doc,settings}=w;
  const [symmetry,show] = useState(!!settings.symmetry);
  const current = choices.find(choice=>modes[choice]===settings.symmetry?.mode);
  const choose = (name:Guide) => {
    if (name==='Symmetry') return show(!symmetry);
    const ruler = settings.ruler?.name===name ? undefined : {...rulerFor(name,doc),name};
    w.set({ruler});
    w.close();
  };
  return <>
    <GuidesPanel paper={doc.paper} dpi={doc.dpi} onPaper={paper=>w.edit(draft=>{draft.paper=paper;})}
      onGuide={w.device==='phone'?undefined:choose} current={settings.ruler?.name} compact/>
    {symmetry && <Chips className="p-3" label="Symmetry" options={choices} value={current ?? []}
      onChange={choice=>w.set({symmetry:choice===current?undefined:{
        mode:modes[choice],centre:{x:doc.width/2,y:doc.height/2},sectors:6,
      }})}/>}
  </>;
};
