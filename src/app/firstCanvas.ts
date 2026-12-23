import { makeLayer, makeShape, newCanvas, type Coord, type Paint, type Shape } from '@dopamindlabs/writer-paper/drawing';

const midnight = '#172d3a', cream = '#fff6db', gold = '#ffb452', blue = '#8edce2';
const sky:Paint = {kind:'linear',points:[{x:395,y:124},{x:505,y:440}],colours:['#76d7e3','#2774ad','#253b6b']};
const sea:Paint = {kind:'linear',points:[{x:420,y:404},{x:370,y:630}],colours:['#1b528a','#229cbb','#8ad3bb']};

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

function patch(fill:Paint,coords:number[]) {
  return makeShape('polygon',curve(coords),{fill,colour:typeof fill==='string' ? fill : midnight,width:1});
}
function spot(colour:string,xyr:number[]) {
  const [x,y,r] = xyr;
  return makeShape('ellipse',[{x:x-r,y:y-r},{x:x+r,y:y+r}],{fill:colour,colour,width:0.6});
}

function hindwing() {
  const outline = patch(midnight,[574,390, 350,334,190,420,231,498, 218,527,236,550,252,557,
    247,578,267,600,292,603, 301,629,338,640,354,636, 365,670,330,699,345,708,
    363,715,377,647,395,652, 421,670,442,656,458,645, 505,665,548,604,571,499, 580,445,575,421,574,390]);
  return [outline,
    patch(sea,[558,411, 453,417,309,401,264,472, 287,505,430,456,558,411]),
    patch(sea,[552,427, 479,463,353,488,284,501, 308,585,455,491,552,427]),
    patch(sea,[555,433, 476,493,400,540,337,552, 365,625,495,511,555,433]),
    patch(sea,[558,438, 517,495,443,568,391,584, 439,639,536,503,558,438]),
    patch(sea,[562,442, 542,503,495,583,464,597, 512,618,550,535,562,442]),
    ...[[255,506,9],[279,550,14],[322,585,15],[372,613,14],[427,626,11],[472,623,8]].flatMap(([x,y,r])=>
      [spot(gold,[x,y,r]),spot(midnight,[x+2,y-2,r*0.68]),spot(blue,[x+3,y-3,r*0.31])]),
    ...[[248,528,3],[266,565,4],[283,583,3],[307,605,3],[334,618,4],[405,639,4],[447,638,3],[478,637,3]]
      .map(p=>spot(cream,p)),
  ];
}

function forewing() {
  const outline = patch(midnight,[573,393, 461,181,214,44,114,70, 71,80,113,193,142,213,
    128,239,166,275,178,283, 170,310,215,342,229,341, 230,369,268,387,295,390,
    321,438,443,443,572,414, 578,409,576,401,573,393]);
  return [outline,
    patch(sky,[556,371, 453,211,278,124,187,110, 269,157,362,202,412,276, 450,311,505,336,556,371]),
    patch(sky,[555,382, 461,328,422,310,388,272, 310,175,227,150,217,180, 236,250,460,343,555,382]),
    patch(sky,[556,391, 459,365,364,317,277,256, 237,241,199,254,265,299, 328,336,464,371,556,391]),
    patch(sky,[552,397, 489,391,353,355,276,316, 243,307,252,347,303,361, 356,379,492,397,552,397]),
    patch(sky,[547,403, 440,402,399,394,320,378, 304,415,456,431,547,403]),
    patch(gold,[160,111, 130,127,161,219,218,237, 199,191,200,159,160,111]),
    patch(gold,[196,245, 180,250,186,291,239,304, 232,277,217,247,196,245]),
    ...[[114,92,6],[129,89,4],[147,91,5],[169,97,5],[198,105,4],[225,115,3],[119,128,6],[126,151,5],
      [137,173,4],[158,208,7],[176,224,5],[161,246,4],[175,265,4],[215,318,7],[231,329,5],
      [258,361,5],[282,375,4],[310,388,3],[350,411,3]].map(p=>spot(cream,p)),
    ...[[169,164,10],[185,193,5],[211,280,8]].map(p=>spot(midnight,p)),
    ...[[167,161,4],[210,277,3]].map(p=>spot(cream,p)),
  ];
}

function body() {
  const antenna = makeShape('line',curve([576,344, 572,286,539,223,494,209]),{colour:midnight,width:3});
  const mirror = (s:Shape):Shape => ({...s,points:s.points.map(p=>({x:1160-p.x,y:p.y}))});
  const end = patch(midnight,[513,218, 478,191,478,211,493,211, 501,211,505,215,513,218]);
  return [antenna,mirror(antenna),end,mirror(end),
    patch(midnight,[580,353, 549,353,570,562,580,566, 590,562,611,353,580,353]),
    spot(midnight,[580,348,15]),spot(midnight,[580,382,21]),
    patch('#426275',[577,367, 560,378,578,445,577,405, 575,389,584,368,577,367]),
    spot(cream,[574,344,2]),
    ...[433,451,469,487,505,523].map(y => makeShape('line',
      curve([574,y,576,y+3,584,y+3,586,y]),{width:2,colour:'#597988'}))];
}

export function firstCanvas() {
  const drawing = newCanvas({width:1160,height:780});
  drawing.frames[0].layers=[makeLayer('Butterfly',[...hindwing(),...forewing(),...body()]),makeLayer('Ink')];
  return drawing;
}
