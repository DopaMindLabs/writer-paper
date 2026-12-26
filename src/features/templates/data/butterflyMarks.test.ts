import { expect, it } from 'vitest';
import { line } from './butterflyMarks';

it('keeps the editable outline within half a display pixel of the curve at 8× on a 2× tablet',()=>{
  // This cubic traces y = x (1 - x / 192). Check between each pair of vertices.
  const {points}=line('#ffffff',1,[0,0,64,64,128,64,192,0]);
  for (const [i,a] of points.slice(0,-1).entries()) {
    const b=points[i+1];
    const x=(a.x+b.x)/2;
    const error=Math.abs(x*(1-x/192)-(a.y+b.y)/2);
    expect(error*8*2).toBeLessThan(0.5);
  }
});
