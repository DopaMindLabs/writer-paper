import type { CSSProperties } from 'react';
import { outlines } from './firstCanvas';

// A non-interactive tracing guide. It never becomes part of the drawing or an export.
export function WingGuide({style}:{style:CSSProperties}) {
  return <svg viewBox="0 0 1160 780" style={style} className="wing-guide" aria-hidden="true"
    fill="none" stroke="#a3a3a3" strokeWidth="3" strokeDasharray="0.1 10" strokeLinecap="round">
    {outlines.map((points,i)=><polygon key={i} points={points}/>)}
    {[[880,192,40],[816,456,34]].map(([x,y,r])=>
      <g key={x} transform={`rotate(-14 ${x} ${y})`}>
        <ellipse cx={x} cy={y} rx={1.16*r} ry={r}/>
        <ellipse cx={x} cy={y} rx={0.58*r} ry={r/2}/>
      </g>)}
    <path d="M592 294 Q809 68 1135 49 M592 294 Q894 158 1096 140 M592 294 Q850 256 1035 274
      M592 316 Q821 346 950 465 M592 321 Q754 446 849 577 M592 320 Q719 378 753 582
      M587 206 Q645 105 720 87" strokeWidth="2.2"/>
  </svg>;
}
