import { makeLayer, makeShape, newCanvas, type Coord, type Paint } from '@dopamindlabs/writer-paper/drawing';

const midnight = '#201d23', cream = '#fff1d2', gold = '#eda957';
const sky:Paint = {kind:'linear',points:[{x:60,y:120},{x:500,y:260}],
  colours:['#414961','#7393a6','#a5b6be','#f5bd74','#df7541','#bb4d3a']};
const sea:Paint = {kind:'linear',points:[{x:215,y:495},{x:532,y:378}],
  colours:['#534760','#ac7687','#ecd1af','#edaa60','#d96a3d']};

// Each wing cell is an ordinary editable polygon. The first pair is the starting
// point and every three pairs after it describe the next cubic Bézier segment.
function curve([x,y,...rest]:number[]) {
  const path:Coord[] = [{x,y}];
  for (let i=0;i<rest.length;i+=6) {
    const [a,b,c,d,u,v] = rest.slice(i,i+6);
    for (let step=1;step<=12;step++) {
      const t=step/12, r=1-t;
      path.push({x:r**3*x+3*r*r*t*a+3*r*t*t*c+t**3*u, y:r**3*y+3*r*r*t*b+3*r*t*t*d+t**3*v});
    }
    x=u;
    y=v;
  }
  return path;
}

function patch(fill:Paint, coords:number[]) {
  return makeShape('polygon',curve(coords),{fill,colour:midnight,width:3});
}

function vein(coords:number[], width=1.6, colour=midnight) {
  return makeShape('line',curve(coords),{colour,width});
}

function spot(colour:string, [x,y,r]:number[]) {
  return makeShape('ellipse',[{x:x-r,y:y-r},{x:x+r,y:y+r}],{fill:colour,colour,width:0.6});
}

const lower = [567,315, 490,315,352,345,200,382, 173,459,218,545,308,581,
  352,598,280,664,280,706, 278,747,328,750,345,711, 372,648,375,607,406,582,
  499,562,538,428,567,315];
const upper = [568,279, 455,119,224,18,24,42, 0,95,91,157,154,341,
  220,341,386,318,568,308, 574,294,569,288,568,279];

function hindwing() {
  const edge=[272,369, 296,394,243,399,273,420, 294,440,258,449,289,462,
    327,475,295,493,329,507, 362,518,344,572,374,552];
  return [
    patch(sea,lower),
    patch('#808da1',[307,581, 353,596,280,665,280,706, 278,747,328,750,345,711,
      372,648,375,607,406,582, 365,542,349,573,307,581]),
    vein(edge,8,cream), vein(edge.map((n,i)=>i%2?n:n-13),2),
    ...[[191,406],[212,469],[255,525],[311,577],[386,559],[446,524],[503,457]]
      .map(([x,y])=>vein([565,322,485,342,(x+540)/2,(y+300)/2,x,y])),
    ...[0,1,2,3,4,5].map(i=>vein([337+i*5,586,359,620,283+i*8,674,284+i*6,714],1)),
    ...eye(347,447,39),
  ];
}

function forewing() {
  const edge=[129,47, 105,71,156,78,144,98, 134,119,180,118,167,140,
    152,163,211,172,196,192, 182,215,230,220,218,241, 204,261,268,280,245,325];
  return [
    patch(sky,upper),
    vein(edge,9,cream), vein(edge.map((n,i)=>i%2?n:n-14),2),
    ...[[25,49],[35,92],[64,140],[99,214],[125,274],[154,337],[246,328]]
      .map(([x,y],i)=>vein([568,294,425+i*15,161+i*29,155,60+i*49,x,y],i%3===0?2.8:1.5)),
    ...[[77,77],[83,98],[94,121],[104,149],[120,186],[138,230],[160,265]].map(([x,y])=>spot(cream,[x,y,5])),
    ...Array.from({length:44},(_,i) => {
      const t=i/44, x=30+t*94, y=54+t*217;
      return makeShape('line',[{x,y},{x:x+23+16*Math.sin(i*15),y:y+17-14*t}],{width:1,opacity:0.64});
    }),
    ...eye(285,177,44),
  ];
}

function eye(x:number,y:number,r:number) {
  const rings = [midnight,cream,gold,midnight,'#b65537',midnight].map((c,i) =>
    spot(c,[x,y,r*[1,.93,.75,.61,.55,.39][i]]));
  const rays = Array.from({length:32},(_,i)=>{
    const angle=i*Math.PI/16;
    const at = (d:number) => ({x:x+d*r*Math.cos(angle),y:y+d*r*Math.sin(angle)});
    return makeShape('line',[at(.71),at(.88)],{width:1.2});
  });
  return [...rings,...rays,spot(cream,[x+7,y-6,3.5])];
}

// The dotted half shares the exact outline of the editable marks.
export const outlines = [upper,lower].map(coords =>
  curve(coords).map(p=>[1160-p.x,p.y].join(',')).join(' '));

function body() {
  const antenna = vein([573,206, 548,148,488,97,440,87],2);
  const feathers = Array.from({length:22},(_,i)=>{
    const x=445+5.4*i, y=88+2.2*i+0.12*i*i;
    return makeShape('line',[{x:x-10,y:y+9},{x:x+7,y:y-9}],{width:1.2});
  });
  const thorax = patch('#4b2824',[580,205, 536,207,530,322,580,323, 629,322,627,207,580,205]);
  return [antenna,...feathers,
    patch(gold,[580,305, 532,299,562,508,580,526, 599,502,627,298,580,305]),
    ...[332,361,391,420,450,478,498].map((y,i) => vein([555+i*2,y,571,y+9,589,y+9,605-i*2,y],2)),
    spot(midnight,[580,210,18]),thorax,
    ...Array.from({length:30},(_,i)=>{
      const x=Math.cos(i*2.4), y=Math.sin(i*2.4);
      return makeShape('line',[{x:580+6*x,y:259+11*y},{x:580+38*x,y:259+61*y}],
        {width:2.4,colour:i%2?midnight:'#d67850'});
    }),
  ];
}

export function firstCanvas() {
  const drawing = newCanvas({width:1160,height:780});
  const wing = makeLayer('Butterfly',[...hindwing(),...forewing(),...body()]);
  drawing.frames[0].layers=[wing,makeLayer('Ink')];
  return drawing;
}
