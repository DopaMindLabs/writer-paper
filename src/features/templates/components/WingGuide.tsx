import type { CSSProperties } from 'react';
import { bed, flowers, petals, plume } from '@/features/templates/data/butterflyGarden';
import { forewing, hills, hindwing, moon, palette, river, sky, sun } from '@/features/templates/data/butterflyWings';

const path=([x,y,...points]:number[])=>'M'+x+' '+y+'C'+points.join(' ')+'Z';
const blooms=flowers.map(flower=>petals(flower).map(p=>path(p.contour)).join(''));
const edge={stroke:'#84799d',strokeWidth:3.2,strokeDasharray:'0.3 9',fill:'#e1deee'};

// Trace the large shapes, leaving the smaller brush marks for the artist.
// The guide is an overlay and never enters a saved drawing or export.
export function WingGuide({style,variation=0}:{style:CSSProperties;variation?:number}) {
  const {night}=palette(variation);
  return <svg viewBox="0 0 1160 780" style={style} className="wing-guide" aria-hidden="true">
    <g transform="translate(1160 0) scale(-1 1)" strokeLinecap="round" stroke="#ada5bb"
      strokeWidth="2.4" strokeDasharray="0.2 7" fill="#ffffff">
      <path d={path(hindwing)} {...edge}/>
      <path d={path(bed)} fill="#f3fafa"/>
      <path d={path(plume)}/>
      {flowers.map(([x,y,r],i)=><g key={x}>
        <path d={blooms[i]} fill={i?'#fffdf5':'#fff4f3'}/>
        <circle cx={x} cy={y} r={r*0.265} fill="#e1deee"/>
      </g>)}
      <path d={path(forewing)} {...edge}/>
      <path d={path(sky)} fill="#faf6ff"/>
      {night?<path d={path(moon)}/>:<circle cx={sun[0]} cy={sun[1]} r={sun[2]} fill="#fffbed"/>}
      {hills.map((hill,i)=><path key={i} d={path(hill)} fill={i%2?'#ffffff':'#fff4f5'}/>)}
      <path d={path(river)} fill="#f1fbff"/>
    </g>
  </svg>;
}
