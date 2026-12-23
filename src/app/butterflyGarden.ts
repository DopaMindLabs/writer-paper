import { coral, cream, dot, gold, ink, line, mint, patch, spots, star, wash } from './butterflyMarks';
import { hindwing, type Palette } from './butterflyWings';

const lime='#dbf541', jade='#00817b', blue='#253092', rose='#ec155e';
export const flowers=[[303,482,86,9],[415,536,43,7],[200,449,30,6]];

export const bed=[552,341, 379,354,190,325,141,452,
  131,484,164,481,177,492, 161,519,197,557,239,548,
  234,594,291,611,338,578, 405,542,370,628,414,619,
  472,608,472,518,482,468, 492,418,532,358,552,341];
export const plume=[339,579, 312,602,338,642,256,697,
  186,744,241,775,286,716, 326,662,311,635,359,612, 387,595,359,557,339,579];

// Work in coordinates along and across the stem. The fold follows the bend
// of the blade and leaves a sliver of light along its edge.
function leaf([x,y,u,v,bend,width]:number[],colour:string,fold:string) {
  const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
  const at=(t:number,d:number)=>[x+t*dx-d*dy/len,y+t*dy+d*dx/len];
  return [
    patch(colour,[x,y,...at(0.27,bend-width),...at(0.64,bend-width),u,v,
      ...at(0.73,bend+width),...at(0.31,bend+width),x,y]),
    patch(fold,[x,y,...at(0.29,bend-0.18*width),...at(0.72,bend*0.88),u,v,
      ...at(0.73,bend+width),...at(0.31,bend+width),x,y]),
    line(cream,1.3,[...at(0.07,bend*0.18),...at(0.3,bend*0.9),...at(0.48,bend*0.81),...at(0.72,bend*0.57)]),
  ];
}

// Draw a separate, slightly cupped petal with a cleft in the outer edge.
function petal([x,y,r,n]:number[],i:number) {
  const angle=i*Math.PI*2/n+0.29+0.08*Math.sin(i*3.5);
  const length=r*(0.95+0.06*Math.sin(i*43));
  const width=length*Math.PI*1.14/n;
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(t:number,k:number)=>[x+length*t*c-width*k*s,y+length*t*s+width*k*c];
  return {
    contour:[x,y,...at(0.36,-0.41),...at(1.13,-1.69),...at(0.93,-0.13),
      ...at(1.12,0.22),...at(1,1.05),...at(0.72,0.82),
      ...at(0.42,0.75),...at(0.11,0.22),x,y],
    axis:[x,y,...at(1,0)],
    streak:[...at(0.18,0),...at(0.37,-0.28),...at(0.63,-0.24),...at(0.81,-0.26),
      ...at(0.62,-0.16),...at(0.49,-0.06),...at(0.24,0.21)],
    vein:[...at(0.3,0.22),...at(0.47,0.33),...at(0.67,0.33),...at(0.78,0.26)],
    fleck:[...at(0.59,0.08),...at(0.74,0.08),...at(0.9,0.05),...at(0.91,0.12),
      ...at(0.89,0.2),...at(0.65,0.13),...at(0.59,0.08)],
  };
}

export function petals(flower:number[]) {
  return Array.from({length:flower[3]},(_,i)=>petal(flower,i));
}

function bloom(flower:number[],colours:string[]) {
  const [x,y,r]=flower;
  const count=Math.round(r*0.16)+5;
  const pollen=Array.from({length:count},(_,i)=>{
    const a=2*Math.PI*i/count,d=r*(0.18+0.022*Math.cos(i*2.7));
    return dot(i%2?gold:cream,[x+d*Math.cos(a),y+d*Math.sin(a),0.78+0.022*r]);
  });
  return [
    ...petals(flower).flatMap(({contour,axis,streak,vein,fleck},i)=>[
      patch(wash(axis,i%2?[colours[0],colours[1]]:colours),contour),
      patch(colours[0],streak,0.66),patch(cream,fleck,0.6),line(cream,r*0.014,vein),
    ]),
    dot(ink,[x,y,r*0.265]),...pollen,dot(gold,[x,y,r*0.093]),
  ];
}

const leaves=[
  [301,460,199,393,8,20],[292,463,277,384,-10,15],
  [271,486,155,466,-20,17],[264,480,184,527,12,17],
  [290,510,242,570,-4,12],[310,515,295,583,11,15],
  [324,553,365,589,8,13],[320,520,334,574,2,11],
  [390,520,351,403,-18,20],[345,448,430,382,-9,16],
  [400,490,485,441,-12,16],[385,494,397,425,12,10],
  [459,472,502,388,-3,14],[453,459,504,471,6,12],
  [434,517,474,496,-5,9],[405,551,393,603,-6,9],[420,563,446,598,-3,11],
];

function foliage() {
  const greens=[[mint,jade],[lime,'#07ba90'],['#06dcbe',blue],[mint,'#00b499']];
  return [
    line(ink,5,[285,551, 346,514,457,480,486,428]),
    line(ink,4,[420,519, 421,475,436,461,430,423]),
    ...leaves.flatMap((l,i)=>leaf(l,greens[i%4][0],greens[i%4][1])),
    patch(rose,[429,444, 377,417,423,376,430,405, 458,379,472,425,429,444]),
    patch(coral,[429,437, 432,420,438,401,455,397, 453,417,447,427,429,437]),
    patch(gold,[430,432, 421,410,421,394,429,385, 437,399,437,413,430,432]),
    ...spots(cream,[[233,414,4],[221,405,2.4],[217,509,3],[378,396,4],[365,400,2],
      [471,473,4],[463,480,2],[473,484,1.7],[374,563,3],[378,571,2]]),
    star(cream,[472,405,12]),star(gold,[214,533,10]),star(cream,[268,565,9]),
  ];
}

function tail(p:Palette) {
  return [
    patch(wash([335,577,225,746],p.fringe),plume),
    patch(ink,[339,611, 307,682,233,718,243,735, 266,744,306,679,339,611]),
    dot(mint,[262,714,7,18,38]),
    star(cream,[348,599,11]),
    ...spots(cream,[[238,740,3],[229,735,1.8],[263,737,2],[357,586,2.2],[340,610,2.2]]),
  ];
}

function scallops() {
  return [
    patch(coral,[519,425, 484,466,508,541,470,577, 521,541,496,494,519,425]),
    patch(gold,[475,539, 473,587,441,638,420,634, 396,627,459,614,475,539]),
    patch(coral,[316,579, 314,613,250,622,252,592, 252,581,276,614,316,579]),
    ...spots(mint,[[179,544,5,8,-40],[194,554,3.8,5.5,-49],[207,560,2.5],
      [223,562,3.8],[392,627,4,6,-45],[406,636,2],[476,558,3,7,24]]),
    ...spots(cream,[[133,440,2],[128,454,3],[129,467,2],[135,479,2.4],[146,490,3],
      [166,525,2.9],[171,534,1.8],[238,579,3.3],[243,592,2],[275,612,2],[293,607,3.2],
      [312,601,2.3],[380,612,2],[451,619,3],[458,602,2.2],[491,526,2.5],[497,504,2]]),
    star(cream,[493,489,8]),star(gold,[511,417,10]),
  ];
}

// Plants in the near bank overlap the edge of the hills.
export function riverbank() {
  return [
    patch(ink,[209,353, 201,288,179,255,170,219, 224,239,209,309,238,349]),
    ...leaf([224,343,186,246,-10,13],jade,mint),
    ...leaf([238,339,245,275,-12,14],lime,jade),
    ...leaf([251,339,282,296,-4,9],mint,jade),
    ...leaf([241,336,212,296,0,9],mint,blue),
    ...leaf([524,324,432,289,9,10],jade,lime),
    ...leaf([521,320,478,284,-1,8],jade,mint),
    ...spots(gold,[[213,281,6],[223,266,4],[207,264,3.7],[268,291,3.8],[284,283,2.1]]),
    star(cream,[212,233,10]),
  ];
}

export function garden(p:Palette) {
  return [
    patch(wash([278,360,374,736],[ink,ink,p.rim]),hindwing),
    patch(wash([239,358,417,627],p.garden),bed),
    ...tail(p),...scallops(),...foliage(),
    ...bloom(flowers[0],p.flower),...bloom(flowers[1],[gold,'#ffec68',cream]),
    ...bloom(flowers[2],['#ffb44c',cream,'#ffffff']),
  ];
}
