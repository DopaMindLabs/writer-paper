import { brush, drawStroke, makeLayer, newCanvas, type Mark } from '@dopamindlabs/writer-paper/drawing';
import { dot } from './butterflyMarks';

const ink = '#243731', sun = '#ed714a';

/** Hills drawn with a pen, so a first page has ink to select and erase. */
export function landscape() {
  let seed = 71;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const marks: Mark[] = [dot(sun, [782, 272, 138])];
  const line = (colour: string, width: number, coords: number[][]) => {
    const points = coords.map(([x, y]) => ({ x: 600 + x * 1.9, y: 450 + y * 1.9, pressure: random() * 0.6 + 0.2 }));
    marks.push(drawStroke(points, brush('pen', { colour, width: width * 1.9 })));
  };
  const ridge = (x: number) => 15 - 110 * Math.exp(-(((x + 110) / 85) ** 2))
    - 55 * Math.exp(-(((x - 185) / 62) ** 2)) + 6 * Math.sin(x / 19) + 3 * Math.sin(x / 6);
  for (let i = 0; i < 3; i++) {
    line(ink, i ? 1 : 2.5, Array.from({length: 151}, (_, j) => {
      const x = j * 4 - 300;
      return [x, ridge(x) + random() * 4 + i * 3];
    }));
  }
  for (let x = -235; x < 240; x += 3 + random() * 5) {
    const y = ridge(x) + 8;
    const length = random() * (32 - y) * 0.65;
    line(ink, 1, [[x, y], [x - length * 0.36, y + length]]);
  }
  for (let x = -265; x < 266; x += 6) {
    const height = (5 + random() * 28) * (0.6 + Math.abs(x) / 200);
    const tree = [[x, 48 - height]];
    for (let j = 1; j <= 14; j++) {
      tree.push([x + (-1) ** j * j * height / 95, 48 - height + j * height / 14]);
    }
    line(ink, 2.8, tree);
  }
  line(ink, 3, [[-291, 49], [0, 47], [287, 50]]);
  for (let j = 1; j <= 94; j++) {
    const x = (random() - 0.5) * (550 - j * 3);
    const y = 53 + j * 1.12;
    line(Math.abs(x - 92) < 46 ? sun : ink, random() * 2 + 0.8,
      [[x, y], [x + 8 + random() * 43, y + random() * 2]]);
  }
  for (const [x, y] of [[-28,-128], [-7,-113], [9,-145]]) {
    line(ink, 2.4, [[x-11,y-5],[x-4,y-4],[x,y],[x+5,y-5],[x+12,y-8]]);
  }
  const drawing = newCanvas({ width: 1200, height: 900 });
  drawing.frames[0].layers = [makeLayer('Ink', marks)];
  return drawing;
}
