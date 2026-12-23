import { makeLayer, makeShape, newCanvas, type Coord, type Paint } from '@dopamindlabs/writer-paper/drawing';

const midnight = '#201d23', cream = '#fff1d2', gold = '#eda957';
const wings = [
  {upper:['#373748','#49516a','#7794ad','#abc6d1','#cccac4','#df9e6d','#ca6447','#b44d38'],
    lower:['#564360','#876081','#ccafa1','#f5e1c4','#e18d52','#c76547'],spots:7},
  {upper:['#162536','#396994','#84cfe2','#5cb6a6','#154650'],
    lower:['#223144','#4b658d','#b4cfe4','#73c8bd','#2c6e7c'],spots:4},
  {upper:['#352031','#873d50','#dc7765','#f7c867','#ca5531'],
    lower:['#512838','#ba526a','#f7a173','#ffe09c','#ba6249'],spots:5},
];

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

// Taper the pen strokes as they fan out from the wing root.
function hatching(origin:Coord,edge:number[],count:number) {
  const rim=curve(edge);
  return Array.from({length:count},(_,i)=>{
    const point=rim[Math.floor(i*rim.length/count)];
    const along=(fraction:number)=>({
      x:origin.x+(point.x-origin.x)*fraction, y:origin.y+(point.y-origin.y)*fraction,
    });
    const from=i%3===0 ? 0.06 : 0.91+0.07*Math.sin(i*107);
    const to=i%3===0 ? 0.13+0.2*Math.sin(i*71)**2 : Math.max(0.7,from-0.09);
    const base=along(from);
    return makeShape('polygon',[base,{x:base.x+1.6,y:base.y+1.7},along(to)],
      {width:0.35,fill:midnight,colour:midnight,opacity:0.78});
  });
}

function hindwing(colours:string[]) {
  const edge=[272,369, 296,394,243,399,273,420, 294,440,258,449,289,462,
    327,475,295,493,329,507, 362,518,344,572,374,552];
  return [
    patch({kind:'linear',points:[{x:215,y:495},{x:532,y:378}],colours},lower),
    patch('#808da1',[307,581, 353,596,280,665,280,706, 278,747,328,750,345,711,
      372,648,375,607,406,582, 365,542,349,573,307,581]),
    vein(edge,8,cream), vein(edge.map((n,i)=>i%2?n:n-13),2),
    ...[[191,406],[212,469],[255,525],[311,577],[386,559],[446,524],[503,457]]
      .map(([x,y])=>vein([565,322,485,342,(x+540)/2,(y+300)/2,x,y])),
    ...[0,1,2,3,4,5].map(i=>vein([337+i*5,586,359,620,283+i*8,674,284+i*6,714],1)),
    ...hatching({x:568,y:322},lower,154),
    ...eye(344,456,37),
  ];
}

function forewing(colours:string[],spots:number) {
  const edge=[129,47, 105,71,156,78,144,98, 134,119,180,118,167,140,
    152,163,211,172,196,192, 182,215,230,220,218,241, 204,261,268,280,245,325];
  return [
    patch({kind:'linear',points:[{x:60,y:120},{x:500,y:260}],colours},upper),
    vein(edge,9,cream), vein(edge.map((n,i)=>i%2?n:n-14),2),
    ...[[25,49],[35,92],[64,140],[99,214],[125,274],[154,337],[246,328]]
      .map(([x,y],i)=>vein([568,294,425+i*15,161+i*29,155,60+i*49,x,y],i%3===0?2.8:1.5)),
    ...[[77,77],[83,98],[94,121],[104,149],[120,186],[138,230],[160,265]].slice(0,spots).map(([x,y])=>spot(cream,[x,y,5])),
    ...Array.from({length:44},(_,i) => {
      const t=i/44, x=30+t*94, y=54+t*217;
      return makeShape('line',[{x,y},{x:x+23+16*Math.sin(i*15),y:y+17-14*t}],{width:1,opacity:0.64});
    }),
    ...hatching({x:568,y:294},upper,198),
    ...eye(280,192,44),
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
  const feathers = Array.from({length:38},(_,i)=>{
    const x=444+3.3*i, y=88+1.25*i+0.045*i*i;
    return makeShape('line',[{x:x-10,y:y+9},{x:x+7,y:y-9}],{width:1.2});
  });
  const thorax = patch('#4b2824',[580,205, 536,207,530,322,580,323, 629,322,627,207,580,205]);
  return [antenna,...feathers,
    patch(gold,[580,305, 532,299,562,508,580,526, 599,502,627,298,580,305]),
    ...[332,361,391,420,450,478,498].map((y,i) => vein([555+i*2,y,571,y+9,589,y+9,605-i*2,y],2)),
    spot(midnight,[580,210,18]),thorax,
    ...Array.from({length:100},(_,i)=>{
      const x=Math.cos(i*2.4), y=Math.sin(i*2.4);
      const spread=1+0.19*Math.sin(i*17);
      return makeShape('line',[{x:580+12*x,y:262+18*y},{x:580+39*spread*x,y:262+57*spread*y}],
        {width:1.75,colour:i%3?midnight:'#d67850'});
    }),
  ];
}

export function firstCanvas(variation=0) {
  const design=wings[variation%wings.length];
  const drawing = newCanvas({width:1160,height:780});
  const wing = makeLayer('Butterfly',[...hindwing(design.lower),...forewing(design.upper,design.spots),...body()]);
  drawing.frames[0].layers=[wing,makeLayer('Ink')];
  return drawing;
}
