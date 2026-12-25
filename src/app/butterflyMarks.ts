import { makeShape, type Coord, type Paint } from '@dopamindlabs/writer-paper/drawing';

export const ink='#1c144d', cream='#fff7d1', gold='#ffcf21', mint='#68ffce', coral='#ff4261';

export function point(x:number,y:number):Coord {
  return {x:Math.round(x*100)/100,y:Math.round(y*100)/100};
}

// Each contour starts with a point, then control points and an end for each cubic.
// For n equal steps the cubic's chord error is at most 3 * bend / (4 * n²).
// Allow for rounding to hundredths and 8× zoom on a 2× tablet screen.
function curve([x,y,...rest]:number[]) {
  const path=[point(x,y)];
  for (let i=0;i<rest.length;i+=6) {
    const [a,b,c,d,u,v]=rest.slice(i,i+6);
    const bend=Math.max(Math.hypot(x-2*a+c,y-2*b+d),Math.hypot(a-2*c+u,b-2*d+v));
    const steps=Math.max(1,Math.min(128,Math.ceil(Math.sqrt(32*bend))));
    for (let step=1;step<=steps;step++) {
      const t=step/steps, r=1-t;
      path.push(point(r**3*x+3*r*r*t*a+3*r*t*t*c+t**3*u,r**3*y+3*r*r*t*b+3*r*t*t*d+t**3*v));
    }
    x=u;
    y=v;
  }
  return path;
}

export const wash=([x,y,u,v]:number[],colours:string[]):Paint=>({
  kind:'linear',points:[point(x,y),point(u,v)],colours,
});

export function patch(fill:Paint,coords:number[],opacity=1) {
  const colour=typeof fill==='string'?fill:fill.colours[0];
  return makeShape('polygon',curve(coords),{fill,colour,width:0.2,opacity});
}

export function line(colour:string,width:number,coords:number[]) {
  return makeShape('line',curve(coords),{colour,width});
}

export function dot(fill:Paint,[x,y,r,h=r,angle=0]:number[]) {
  const colour=typeof fill==='string'?fill:fill.colours[0];
  const mark=makeShape('ellipse',[point(x-r,y-h),point(x+r,y+h)],{fill,colour,width:0.2});
  if (angle) {
    const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180);
    mark.matrix=[c,s,-s,c,x-c*x+s*y,y-s*x-c*y];
  }
  return mark;
}

export const spots=(colour:string,points:number[][])=>points.map(p=>dot(colour,p));

export function star(colour:string,[x,y,r]:number[]) {
  const w=r*0.72,a=r*0.15;
  return patch(colour,[x,y-r, x+a,y-a,x+a,y-a,x+w,y, x+a,y+a,x+a,y+a,x,y+r,
    x-a,y+a,x-a,y+a,x-w,y, x-a,y-a,x-a,y-a,x,y-r]);
}
