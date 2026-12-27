import { curvePoints, perspectiveGrid, type DrawingDocument, type Ruler } from '@dopamindlabs/writer-paper/drawing';
import type { CSSProperties } from 'react';

interface Props {
  readonly ruler:Ruler;
  readonly doc:DrawingDocument;
  readonly style:CSSProperties;
}

export const RulerOverlay = ({ruler,doc,style}:Props) => {
  const {kind,points}=ruler;
  const [a,b]=points;
  const radius=Math.hypot(doc.width,doc.height);
  const paths=kind==='perspective' ? perspectiveGrid([...points],radius) : [curvePoints(points)];
  return <svg aria-hidden="true" className="pointer-events-none [grid-area:1/1]" style={style}
    viewBox={`0 0 ${doc.width} ${doc.height}`} stroke="#737373" strokeOpacity=".7" strokeWidth={radius/1200} fill="none">
    {kind==='ellipse' ? <ellipse cx={a.x} cy={a.y} rx={b.x-a.x} ry={b.y-a.y}/> :
      paths.map((path,i)=><polyline key={i} points={path.map(p=>p.x+','+p.y).join(' ')}/>)}
  </svg>;
};
