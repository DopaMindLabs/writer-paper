import type { CSSProperties } from 'react';
import { outlines } from './firstCanvas';

// A non-interactive tracing guide. It never becomes part of the drawing or an export.
export function WingGuide({style}:{style:CSSProperties}) {
  return <svg viewBox="0 0 1160 780" style={style} className="wing-guide" aria-hidden="true"
    fill="none" stroke="#828282" strokeWidth="2" strokeDasharray="0.5 6" strokeLinecap="round">
    {outlines.map((points,i)=><polygon key={i} points={points}/>)}
    <circle cx="875" cy="177" r="44"/>
    <circle cx="813" cy="447" r="39"/>
    <path d="M592 294 Q809 68 1135 49 M592 294 Q894 158 1096 140 M592 294 Q850 256 1035 274
      M592 316 Q821 346 950 465 M592 321 Q754 446 849 577 M592 320 Q719 378 753 582
      M587 206 Q645 105 720 87" strokeWidth="1.25"/>
  </svg>;
}
