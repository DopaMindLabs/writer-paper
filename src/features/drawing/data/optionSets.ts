import type { IconSource } from '@dopamindlabs/writer-ui/Icon';
import {
  Brush, CaretsToAxisDashedHorizontal, CaretsToAxisDashedVertical, Check, Circle, CircleDashed, CircleDot,
  Copy, Crop, Ellipse, Highlighter, ImagePlus, Italic, Lasso, Layers, LetterB, MoveRight, MoveUpRight,
  NumberMark, PaintBucket, PenLine, Proportions, RulerDimensionLine, Scaling, Scissors, Signature, Slash,
  Square, SquareDashed, SquaresIntersect, SquaresSubtract, SquaresUnite, Tag, Trash, Underline,
  WandSparkles,
} from '@dopamindlabs/writer-ui/icons';

export interface Option {
  icon: IconSource;
  label: string;
  /** Runs once and never stays pressed. */
  once?: boolean;
}
type Groups = readonly (readonly Option[])[];

/** The second bar at the bottom. It appears only for the tool in use. */
export const optionSets = {
  eraser: [[
    { icon: Circle, label: 'Hard edge' }, { icon: CircleDashed, label: 'Soft edge' },
    { icon: PenLine, label: 'Whole strokes' },
  ]],
  select: [
    [
      { icon: SquareDashed, label: 'Rectangle' }, { icon: Ellipse, label: 'Ellipse' },
      { icon: Lasso, label: 'Draw around' }, { icon: WandSparkles, label: 'Similar colour' },
    ],
    [
      { icon: SquaresUnite, label: 'Add to selection' }, { icon: SquaresSubtract, label: 'Take from selection' },
      { icon: SquaresIntersect, label: 'Invert', once: true },
    ],
  ],
  transform: [
    [
      { icon: CaretsToAxisDashedVertical, label: 'Flip across', once: true },
      { icon: CaretsToAxisDashedHorizontal, label: 'Flip down', once: true },
      { icon: Scaling, label: 'Resize', once: true }, { icon: Crop, label: 'Crop canvas to this', once: true },
    ],
    [
      { icon: Copy, label: 'Duplicate', once: true }, { icon: Scissors, label: 'Cut', once: true },
      { icon: Trash, label: 'Delete', once: true },
    ],
    [{ icon: Check, label: 'Done', once: true }],
  ],
  shapes: [
    [
      { icon: Slash, label: 'Line' }, { icon: Square, label: 'Rectangle' }, { icon: Ellipse, label: 'Ellipse' },
      { icon: MoveUpRight, label: 'Arrow' },
    ],
    [{ icon: Proportions, label: 'Keep square' }, { icon: Brush, label: 'Draw with current brush' }, { icon: PaintBucket, label: 'Fill inside' }],
  ],
  fill: [
    [
      { icon: PaintBucket, label: 'Flat colour' }, { icon: MoveRight, label: 'Straight gradient' },
      { icon: CircleDot, label: 'Round gradient' },
    ],
    [{ icon: Layers, label: 'Look at all layers' }],
  ],
  text: [
    [{ icon: LetterB, label: 'Bold' }, { icon: Italic, label: 'Italic' }, { icon: Underline, label: 'Underline' }],
  ],
  annotate: [
    [
      { icon: Signature, label: 'Freehand' }, { icon: Tag, label: 'Label' }, { icon: MoveUpRight, label: 'Arrow' },
      { icon: NumberMark, label: 'Number' },
    ],
    [
      { icon: Square, label: 'Box' }, { icon: Highlighter, label: 'Highlight' },
      { icon: RulerDimensionLine, label: 'Scale bar' },
    ],
    [{ icon: ImagePlus, label: 'Add picture', once: true }],
  ],
} as const satisfies Record<string, Groups>;

export type OptionSet = keyof typeof optionSets;
