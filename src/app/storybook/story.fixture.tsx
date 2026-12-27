import { useState, type ReactNode } from 'react';
import type { Decorator } from '@storybook/react-vite';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { Surface, type SurfaceProps } from '@/shared/components/Surface';

/** Set parameters.surface to try the dark theme or 44 px targets, and pad: false to fill the frame. */
export const onSurface: Decorator = (Story, { parameters }) => {
  const { pad = true, className = pad ? 'p-6' : '', ...props } = (parameters.surface ?? {}) as SurfaceProps & { pad?: boolean };
  return <Surface {...props} className={className}><Story /></Surface>;
};

/** Keeps a value for a story, so its controls respond as they would in the app. */
export const Held = <T,>({ start, children }: { start: T; children: (value: T, set: (value: T) => void) => ReactNode }) => {
  const [value, set] = useState(start);
  return children(value, set);
};

export const editing = (drawing: DrawingDocument, set: (drawing: DrawingDocument) => void) =>
  (change: (draft: DrawingDocument) => void) => {
    const draft = structuredClone(drawing);
    change(draft);
    set(draft);
  };

export const about = (component: string) => ({ docs: { description: { component } } });
export const touch = { surface: { touch: true } };
export const dark = { surface: { theme: 'dark' } };
export const tabletPage = { layout: 'fullscreen', surface: { touch: true, pad: false, className: 'h-dvh' } };
export const phonePage = { layout: 'fullscreen', surface: { phone: true, pad: false, className: 'h-dvh w-[390px] max-w-full' } };
