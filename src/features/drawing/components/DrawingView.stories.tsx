import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { brush, newCanvas, paint } from '@dopamindlabs/writer-paper/drawing';
import { cell } from '@/app/storybook/samples.fixture';
import { about, editing, Held, onSurface } from '@/app/storybook/story.fixture';
import { DrawingView } from './DrawingView';

const meta = {
  title: 'Drawing app/Canvas',
  component: DrawingView,
  decorators: [onSurface],
  parameters: { ...about('The drawing engine paints this canvas. Draw on it with a mouse, finger or pen. Pen pressure changes the width.'), surface: { className: 'w-[720px] p-6' } },
  args: { drawing: cell(), label: 'Pyramidal cell', width: 672, ink: { colour: '#a85c44', width: 8 }, onStroke: fn() },
  render: (args) => (
    <Held start={args.drawing}>{(drawing, set) => (
      <DrawingView {...args} drawing={drawing} onStroke={(samples) => {
        args.onStroke?.(samples);
        editing(drawing, set)((draft) => {
          paint(draft.frames[0].layers[draft.frames[0].layers.length - 1], samples, {
            brush: brush('pen', { colour: args.ink.colour, width: args.ink.width }), paper: draft.paper,
          });
        });
      }} />
    )}</Held>
  ),
} satisfies Meta<typeof DrawingView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Draw: Story = {
  play: async ({ canvas, args }) => {
    const surface = canvas.getByRole('img').nextElementSibling;
    if (!surface) throw new Error('Missing drawing surface');
    const pointer = { pointerId: 1, pointerType: 'mouse', isPrimary: true };
    const box = surface.getBoundingClientRect();
    const at = (x: number, y: number) => ({ ...pointer, clientX: box.left + x, clientY: box.top + y });
    await fireEvent.pointerMove(surface, at(10, 10));
    await fireEvent.pointerDown(surface, at(80, 80));
    for (let i = 1; i <= 20; i++) await fireEvent.pointerMove(surface, at(80 + i * 12, 80 + Math.sin(i / 3) * 40));
    await fireEvent.pointerUp(surface, at(320, 90));
    await expect(args.onStroke).toHaveBeenCalledTimes(1);
    await fireEvent.pointerDown(surface, at(20, 20));
    await fireEvent.pointerCancel(surface, at(20, 20));
    await expect(args.onStroke).toHaveBeenCalledTimes(1);
  },
};
export const Blank: Story = { args: { drawing: newCanvas({ width: 1040, height: 700 }), label: 'Untitled' } };
export const Dots: Story = {
  args: { drawing: newCanvas({ width: 1040, height: 700, paper: { style: 'dots', spacing: 28 } }), label: 'Untitled, dotted paper' },
};
export const ReadOnly: Story = { args: { onStroke: undefined }, render: (args) => <DrawingView {...args} /> };
