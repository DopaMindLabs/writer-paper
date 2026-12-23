import { makeLayer, makeShape, newCanvas, type Coord, type Paint, type Shape } from '@dopamindlabs/writer-paper/drawing';
import { forewing, hindwing } from './butterflyWings';

const ink='#130e1a', pearl='#fff9e6';
const palettes=[
  {rim:'#24121c', cells:['#7c061a','#f32908','#ff6d00','#ffb714','#ff7b00','#ff420c'],tip:'#ffd65c'},
  {rim:'#161744', cells:['#180b65','#4332ef','#0955ff','#00aaff','#15e8ee','#076aff'],tip:'#8ffff4'},
  {rim:'#33103c', cells:['#560b74','#ba0a80','#fa1777','#ff4853','#ff8737','#ffb433'],tip:'#ffe193'},
];
type Palette=typeof palettes[number];

const point=(x:number,y:number)=>({x:Math.round(x*100)/100,y:Math.round(y*100)/100});

// Sample the same cubic curves the tracing guide uses into editable Paper shapes.
function curve([x,y,...rest]:number[]) {
  const path:Coord[]=[{x,y}];
  for (let i=0;i<rest.length;i+=6) {
    const [a,b,c,d,u,v]=rest.slice(i,i+6);
    for (let step=1;step<=16;step++) {
      const t=step/16, r=1-t;
      path.push(point(r**3*x+3*r*r*t*a+3*r*t*t*c+t**3*u,r**3*y+3*r*r*t*b+3*r*t*t*d+t**3*v));
    }
    x=u;
    y=v;
  }
  return path;
}

function patch(fill:Paint,coords:number[]) {
  return makeShape('polygon',curve(coords),{fill,colour:ink,width:0.35});
}

function spot([x,y,rx,ry,angle=0]:number[],colour=pearl) {
  const shape=makeShape('ellipse',[point(x-rx,y-ry),point(x+rx,y+ry)],{fill:colour,colour,width:0.2});
  if (angle) {
    const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180);
    shape.matrix=[c,s,-s,c,x-c*x+s*y,y-s*x-c*y];
  }
  return shape;
}

// Draw short, tapered strokes into each cell from its veins. Keep the texture
// deterministic so the very first mark never changes the illustration.
function scales(points:Coord[],tip:string) {
  const centre=points.reduce((sum,p)=>({x:sum.x+p.x/points.length,y:sum.y+p.y/points.length}),{x:0,y:0});
  return Array.from({length:22},(_,i)=>{
    const p=points[Math.floor(i*(points.length-1)/22)];
    const dark=i%3!==1;
    const tint=dark ? ink : tip;
    const length=0.14+0.47*Math.sin(i*42+p.y)**2;
    const dx=(centre.x-p.x)*length, dy=(centre.y-p.y)*length;
    const end=point(p.x+dx,p.y+dy);
    const offset=point(p.x+dx*0.12-dy*0.016,p.y+dy*0.12+dx*0.016);
    return makeShape('polygon',[p,offset,end],{fill:tint,colour:tint,width:0.1,opacity:dark?0.26:0.44});
  });
}

function wing(side:typeof hindwing,design:Palette) {
  const rim:Paint={kind:'linear',points:[point(50,60),point(510,410)],colours:[design.rim,ink,'#080919',design.rim]};
  return [
    patch(rim,side.rim),
    ...side.cells.flatMap((cell,i)=>{
      const radius=464+60*Math.sin(1.7*i);
      const shape=patch({kind:'radial',points:[point(568,332),point(568-radius,332)],colours:design.cells},cell);
      return [shape,...scales(shape.points,design.tip)];
    }),
    ...side.spots.map(values=>spot(values)),
  ];
}

function wingTips(design:Palette) {
  const glass:Paint={kind:'linear',points:[point(100,91),point(219,232)],colours:[pearl,design.tip,design.cells[3]]};
  return forewing.windows.map(coords=>patch(glass,coords));
}

function antenna(side:number) {
  const x=(offset:number)=>580+side*offset;
  return [
    makeShape('line',curve([x(7),240,x(19),194,x(61),108,x(119),74]),{colour:ink,width:3.2}),
    patch(ink,[x(103),85,x(113),78,x(130),54,x(137),62,x(145),72,x(119),76,x(103),85]),
    spot([x(132),65,3,1.3,-side*37],'#887586'),
  ];
}

function body() {
  const shell:Paint={kind:'linear',points:[point(557,300),point(603,300)],colours:[ink,'#48333b','#191423','#070817',ink]};
  return [
    ...antenna(-1),...antenna(1),
    patch(shell,[580,333, 550,334,559,499,574,538, 578,551,582,551,586,538,
      601,499,610,334,580,333]),
    ...[376,398,420,441,461,480,498,514,528].map((y,i)=>{
      const r=18-i*1.1;
      return makeShape('line',curve([580-r,y,570,y+8,590,y+8,580+r,y]),{width:2.5,colour:'#66515a'});
    }),
    spot([580,242,17,18],ink),
    patch(shell,[580,256, 545,255,551,364,580,358, 609,364,615,255,580,256]),
    ...Array.from({length:52},(_,i)=>{
      const a=i*2.4,x=Math.cos(a),y=Math.sin(a);
      const r=1+0.13*Math.sin(i*3.1);
      return makeShape('line',[point(580+13*x,300+28*y),point(580+27*r*x,308+51*r*y)],
        {width:1.6,colour:i%5?ink:'#ba7853',opacity:0.79});
    }),
    ...[-1,1].flatMap(side=>bodySpots(side)),
  ];
}

function bodySpots(side:number) {
  const x=(offset:number)=>580+side*offset;
  return [
    spot([x(13),239,6,9],'#070813'),spot([x(14),235,2,2]),
    spot([x(5),251,2.7,3.8]),spot([x(10),269,4,6,side*33]),
    spot([x(17),285,3,4]),spot([x(18),307,2.8,5]),spot([x(15),333,3,4]),
    ...[371,394,416,436,456,475,493,510].map((y,i)=>spot([x(16-i*0.85),y,2.4-i*0.12,3.7-i*0.18],'#efa85f')),
  ];
}

export function paintedWings(variation:number) {
  const design=palettes[variation%palettes.length];
  return [...wing(hindwing,design),...wing(forewing,design),...wingTips(design)];
}

export function firstCanvas(variation=0) {
  const drawing=newCanvas({width:1160,height:780});
  const shapes:Shape[]=[...paintedWings(variation),...body()];
  drawing.frames[0].layers=[makeLayer('Butterfly',shapes),makeLayer('Ink')];
  return drawing;
}
