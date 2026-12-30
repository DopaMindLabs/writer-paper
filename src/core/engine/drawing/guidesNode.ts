import Konva from 'konva';
import type { Paper } from './model.js';
import type { View } from './surface.js';

/** Draws the lines or dots of the paper, always one pixel sharp. */
export const guidesNode = (paper: Paper, { x, y, width, height, scale }: View) => {
  const step = Math.max(4, paper.spacing * (paper.scale ? scale : 1));
  const startOf = (offset: number) => ((-offset * scale) % step + step) % step;
  const startX = startOf(x),
    startY = startOf(y);
  return new Konva.Shape({
    opacity: paper.strength,
    visible: paper.style !== 'blank',
    sceneFunc: (ctx) => {
      ctx.fillStyle = paper.colour;
      for (let top = startY; top < height; top += step) {
        if (paper.style !== 'dots') ctx.fillRect(0, top, width, 1);
        else
          for (let left = startX; left < width; left += step)
            ctx.fillRect(left - 1, top - 1, 2, 2);
      }
      if (paper.style === 'grid')
        for (let left = startX; left < width; left += step) ctx.fillRect(left, 0, 1, height);
    },
  });
};
