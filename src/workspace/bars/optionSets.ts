import {
  ArrowUpRight, BoxSelect, Brush, Check, Circle, CircleDashed, CircleDot, Copy, Crop, Eye, FlipHorizontal2,
  FlipVertical2, Highlighter, ImagePlus, Lasso, Layers, MoveRight, PaintBucket, Pen, RulerDimensionLine, Scissors,
  Signature, Slash, Square, SquaresSubtract, SquaresUnite, SquaresIntersect, Tag, Trash2, WandSparkles, Bold,
  Italic, Underline, CircleDotDashed, Scaling, type LucideIcon,
} from 'lucide-react';

export interface Option {
  icon: LucideIcon;
  label: string;
  /** Runs once and never stays pressed. */
  once?: boolean;
}
type Groups = readonly (readonly Option[])[];

/** The second bar at the bottom. It appears only for the tool in use. */
export const optionSets = {
  eraser: [[
    { icon: Circle, label: 'Hard eraser' }, { icon: CircleDashed, label: 'Soft eraser' },
    { icon: Pen, label: 'Whole stroke' },
  ]],
  select: [
    [
      { icon: BoxSelect, label: 'Rectangle' }, { icon: CircleDashed, label: 'Ellipse' },
      { icon: Lasso, label: 'Freehand' }, { icon: WandSparkles, label: 'Similar colour' },
    ],
    [
      { icon: SquaresUnite, label: 'Add to selection' }, { icon: SquaresSubtract, label: 'Take away' },
      { icon: SquaresIntersect, label: 'Invert' },
    ],
  ],
  transform: [
    [
      { icon: FlipVertical2, label: 'Flip across', once: true },
      { icon: FlipHorizontal2, label: 'Flip down', once: true },
      { icon: Scaling, label: 'Resize', once: true }, { icon: Crop, label: 'Crop to selection', once: true },
    ],
    [
      { icon: Copy, label: 'Duplicate', once: true }, { icon: Scissors, label: 'Cut', once: true },
      { icon: Trash2, label: 'Delete', once: true },
    ],
    [{ icon: Check, label: 'Done', once: true }],
  ],
  shapes: [
    [
      { icon: Slash, label: 'Line' }, { icon: Square, label: 'Rectangle' }, { icon: Circle, label: 'Ellipse' },
      { icon: MoveRight, label: 'Arrow' },
    ],
    [{ icon: Brush, label: 'Draw with brush' }, { icon: PaintBucket, label: 'Fill shape' }],
  ],
  fill: [
    [
      { icon: PaintBucket, label: 'One colour' }, { icon: MoveRight, label: 'Straight blend' },
      { icon: CircleDot, label: 'Round blend' },
    ],
    [{ icon: Layers, label: 'Look at all layers' }],
  ],
  text: [
    [{ icon: Bold, label: 'Bold' }, { icon: Italic, label: 'Italic' }, { icon: Underline, label: 'Underline' }],
  ],
  annotate: [
    [
      { icon: Signature, label: 'Freehand' }, { icon: Tag, label: 'Label' }, { icon: ArrowUpRight, label: 'Arrow' },
      { icon: CircleDotDashed, label: 'Number' },
    ],
    [
      { icon: Square, label: 'Box' }, { icon: Highlighter, label: 'Highlight' },
      { icon: RulerDimensionLine, label: 'Scale bar' },
    ],
    [{ icon: Eye, label: 'Show annotations' }, { icon: ImagePlus, label: 'Add picture', once: true }],
  ],
} as const satisfies Record<string, Groups>;

export type OptionSet = keyof typeof optionSets;
