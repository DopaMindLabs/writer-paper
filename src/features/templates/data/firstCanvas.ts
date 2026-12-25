import { makeLayer, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { coral, cream, dot, gold, ink, line, mint, patch, spots, star, wash } from './butterflyMarks';
import { garden, riverbank } from './butterflyGarden';
import { landscape, palette } from './butterflyWings';

function antenna(side:number) {
  const x=(offset:number)=>580+side*offset;
  return [
    patch(ink,[x(5),237, x(13),163,x(64),75,x(115),84,
      x(68),83,x(22),164,x(10),237]),
    patch(ink,[x(101),85, x(154),64,x(141),101,x(119),90, x(112),87,x(106),85,x(101),85]),
    dot(coral,[x(128),84,6,3,side*8]),
    dot(gold,[x(144),77,3.8]),
    ...spots(mint,[[x(15),278,4,8,-side*24],[x(17),337,3,5,side*15]]),
    dot(cream,[x(12),241,3]),
  ];
}

function body() {
  const segments=[388,415,441,465,487,507,525];
  return [
    patch(ink,[580,312, 539,296,558,534,580,555, 602,534,621,296,580,312]),
    ...segments.flatMap((y,i)=>{
      const w=22-i*1.85,d=1-i*0.058;
      return [
        patch(i%2?coral:gold,[580-w,y, 578,y+12*d,582,y+12*d,580+w,y,
          582,y+22*d,578,y+22*d,580-w,y]),
        dot(mint,[580,y,3.2-i*0.25]),
      ];
    }),
    dot(ink,[580,245,21,23]),
    patch(ink,[580,256, 534,252,544,362,580,381, 616,362,626,252,580,256]),
    patch(wash([580,275,580,349],[gold,coral,'#8329da']),[580,261, 552,286,554,333,580,363,
      606,333,608,286,580,261]),
    patch(ink,[580,278, 563,297,561,323,580,348, 599,323,597,297,580,278]),
    dot(mint,[580,310,8,17]),dot(cream,[578,302,3,5]),
    line(gold,3,[567,258, 573,265,587,265,593,258]),
    ...antenna(-1),...antenna(1),
  ];
}

function glints() {
  return [
    star(gold,[384,79,22]),star(coral,[349,53,10]),
    star('#1bcab9',[74,349,17]),star(gold,[98,370,9]),
    star(coral,[150,624,22]),star(gold,[184,650,13]),
    star('#7e4bf1',[447,701,13]),
    ...spots('#5635db',[[410,56,3.8],[395,43,2.4],[55,327,3],[125,608,3.3]]),
    ...spots(coral,[[67,381,3.2],[423,713,3.3],[443,731,2.5]]),
    ...spots('#08b7bd',[[162,664,3.5],[136,652,2.5],[366,89,2.6]]),
  ];
}

export function paintedWings(variation:number) {
  const p=palette(variation);
  return [...garden(p),...landscape(p),...riverbank(),...glints()];
}

export function firstCanvas(variation=0) {
  const drawing=newCanvas({width:1160,height:780});
  drawing.frames[0].layers=[makeLayer('Butterfly',[...paintedWings(variation),...body()]),makeLayer('Ink')];
  return drawing;
}
