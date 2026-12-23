import {
  Brush, Eraser, Hand, Layers, Lasso, MessageSquareText, PaintBucket, Shapes, Type, type LucideIcon,
} from 'lucide-react';

export interface ToolEntry { icon: LucideIcon; label: string }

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
