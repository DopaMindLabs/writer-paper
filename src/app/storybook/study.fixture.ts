import { brush, drawStroke, makeLayer, makeShape, makeText, newCanvas, type Coord } from '@dopamindlabs/writer-paper/drawing';
import ink from '@/app/storybook/screens/images/n-ink.svg?raw';
import wash from '@/app/storybook/screens/images/n-wash.svg?raw';

// Only the two bundled illustrations use these absolute line and Bézier commands.
// Keep their shapes editable, including when a story is saved and reopened.
function points(path:string) {
  const result:Coord[]=[];
  for (const [,command,values] of path.matchAll(/([MLQC])([^MLQCZ]+)/g)) {
    const [a,b,c,d,e,f]=values.trim().split(/\s+/).map(Number);
    const last=result[result.length-1];
    if (command==='Q') {
      for (let i=1;i<=3;i++) {
        const t=i/3, r=1-t;
        result.push({x:r*r*last.x+2*r*t*a+t*t*c,y:r*r*last.y+2*r*t*b+t*t*d});
      }
    } else if (command==='C') {
      for (let i=1;i<=20;i++) {
        const t=i/20, r=1-t;
        result.push({x:r**3*last.x+3*r*r*t*a+3*r*t*t*c+t**3*e,y:r**3*last.y+3*r*r*t*b+3*r*t*t*d+t**3*f});
      }
    } else result.push({x:a,y:b});
  }
  return result;
}

const shapes=(source:string)=>Array.from(new DOMParser().parseFromString(source,'image/svg+xml').querySelectorAll('path'),path=>{
  const colour=path.getAttribute('fill') ?? '#161616';
  const opacity=Number(path.getAttribute('fill-opacity') ?? 1);
  return makeShape('polygon',points(path.getAttribute('d') ?? ''),{fill:colour,colour,width:0.01,opacity:opacity===1?1:opacity*1.35});
});

const guide=brush('graphite',{colour:'#6d6d6d',width:1.6});
function guides() {
  const ring=(y:number,rx:number,ry:number)=>drawStroke(Array.from({length:160},(_,i)=>{
    const angle=2*Math.PI*i/159;
    return {x:520+rx*Math.cos(angle),y:y+ry*Math.sin(angle)};
  }),guide);
  return [ring(420,78,78),ring(180,262,120),ring(500,282,112),
    drawStroke([{x:520,y:20},{x:520,y:690}],guide),
    ...[420,252].map(y=>drawStroke([{x:200,y},{x:840,y}],guide))];
}

function label(body:string,x:number,y:number) {
  return makeText(body,{x,y},{font:'Caveat',size:body==='soma'?32:34,colour:'#2b2b2b'});
}

function illustration() {
  const paint=shapes(wash);
  const tint=paint.filter(m=>m.opacity===0.06*1.35);
  const branches=shapes(ink);
  branches.push(makeShape('ellipse',[{x:507,y:417},{x:533,y:439}],{fill:'#a85c44',colour:'#a85c44',width:0.01}));
  return [
    {...makeLayer('Pencil guides',guides()),locked:true,opacity:0.36},
    {...makeLayer('Wash',paint.filter(m=>!tint.includes(m))),group:'Cell',opacity:0.8,blend:'multiply' as const,alphaLock:true},
    {...makeLayer('Tint',tint),group:'Cell',clip:true},
    {...makeLayer('Ink',branches),group:'Cell'},
  ];
}

const layers=illustration();

export function cell(portrait=false) {
  const doc=newCanvas(portrait ? {width:360,height:470} : {width:1040,height:700});
  const artwork=structuredClone(layers);
  if (portrait) {
    for (const layer of artwork) {
      for (const mark of layer.marks) mark.matrix=[640/1040,0,0,431/700,-142,20];
    }
  }
  const labels=portrait ?
    [makeText('apical tuft',{x:222,y:52},{font:'Caveat',size:24}),makeText('axon',{x:190,y:418},{font:'Caveat',size:24})] :
    [label('apical tuft',640,96),label('soma',652,374),label('basal dendrites',735,560),label('axon',545,640)];
  doc.frames[0].layers=[...artwork,makeLayer('Labels',labels)];
  return doc;
}
