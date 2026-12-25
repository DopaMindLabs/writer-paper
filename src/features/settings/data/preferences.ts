import { z } from 'zod';
import { paperSchema } from '@dopamindlabs/writer-paper/drawing';
import { configurableTools } from '@/editor/tools';

export const layouts = ['Standard','Tracing','Minimal','Sketching','Painting','Diagrams'] as const;
export type Layout = typeof layouts[number];
export const openings = ['Last one used', 'Squiggle', 'Blot', 'Other half', 'Nothing'] as const;
export const gestures = ['Two-finger tap', 'Three-finger tap', 'Touch and hold', 'Pen double tap', 'Pen button'] as const;
export const gestureActions = ['Nothing', 'Undo', 'Redo', 'Pick colour', 'Eraser', 'Quick menu'] as const;

export const preferenceSchema = z.strictObject({
  paper: paperSchema,
  opensWith: z.enum(openings),
  penOnly: z.boolean(),
  brushOutline: z.boolean(),
  gestures: z.record(z.enum(gestures), z.enum(gestureActions)),
  layout: z.enum(layouts).optional(),
  hand: z.enum(['Left', 'Right']),
  tools: z.array(z.enum(configurableTools)).min(1).max(configurableTools.length)
    .refine(ids => new Set(ids).size === ids.length).readonly(),
  hideWhileDrawing: z.boolean(),
});

export type PaperPreferences = z.infer<typeof preferenceSchema>;

export interface PreferenceSectionProps {
  readonly value: PaperPreferences;
  readonly onChange: (fields: Partial<PaperPreferences>) => void;
}
