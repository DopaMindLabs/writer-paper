import type { CSSProperties } from 'react';
import { forewing, hindwing } from './butterflyWings';

const path=([x,y,...points]:number[])=>'M'+x+' '+y+'C'+points.join(' ')+'Z';

// Mirror the actual wing contours. The pale half never enters the drawing or an export.
export function WingGuide({style}:{style:CSSProperties}) {
  return <svg viewBox="0 0 1160 780" style={style} className="wing-guide" aria-hidden="true">
    <g transform="translate(1160 0) scale(-1 1)" strokeLinecap="round">
      {[hindwing,forewing].map((wing,i)=><g key={i}>
        <path d={path(wing.rim)} fill="#e1dfdf" stroke="#847d83" strokeWidth="3" strokeDasharray="0.5 9"/>
        <path d={wing.cells.map(path).join('')} fill="white" stroke="#aaa2a3" strokeWidth="2" strokeDasharray="0.5 8"/>
        {wing.spots.map(([x,y,rx,ry,a])=><ellipse key={x+','+y} cx={x} cy={y} rx={rx} ry={ry}
          transform={`rotate(${a} ${x} ${y})`} fill="#fff"/>)}
      </g>)}
      <path d={forewing.windows.map(path).join('')} fill="white"/>
    </g>
  </svg>;
}
