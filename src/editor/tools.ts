import type { IconSource } from '@dopamindlabs/writer-ui/Icon';
import {
  Brush, Eraser, Hand, Layers, Lasso, MessageSquareText, PaintBucket, Shapes, Type,
} from '@dopamindlabs/writer-ui/icons';

export interface ToolEntry { icon: IconSource; label: string }

export const allTools = {
  brush: { icon: Brush, label: 'Brush' },
  eraser: { icon: Eraser, label: 'Eraser' },
  select: { icon: Lasso, label: 'Select' },
  shapes: { icon: Shapes, label: 'Shapes' },
  fill: { icon: PaintBucket, label: 'Fill' },
  text: { icon: Type, label: 'Text' },
  annotate: { icon: MessageSquareText, label: 'Annotate' },
  hand: { icon: Hand, label: 'Move canvas' },
  layers: { icon: Layers, label: 'Layers' },
} as const satisfies Record<string, ToolEntry>;

export type ToolId = keyof typeof allTools;
export const standardTools = ['brush', 'eraser', 'select', 'shapes', 'fill', 'text'] as const;
export const configurableTools = [...standardTools, 'annotate'] as const satisfies readonly ToolId[];
export const phoneTools: readonly ToolId[] = ['brush', 'eraser'];
export const focusTools: readonly ToolId[] = ['brush', 'eraser'];

export const modes = {
  eraser:['Hard edge','Soft edge','Whole strokes'],
  shapes:['Line','Rectangle','Ellipse','Arrow'],
  select:['Draw around','Rectangle','Ellipse','Similar colour'],
  fill:['Flat colour','Straight gradient','Round gradient'],
  annotate:['Arrow','Label','Number','Freehand','Box','Highlight','Scale bar'],
  transform:[],text:[],
};
export type OptionSet = keyof typeof modes;
