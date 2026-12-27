import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { bird, cell, hills, rosette } from '@/app/storybook/samples.fixture';
import { about, onSurface } from '@/app/storybook/story.fixture';
import { CanvasTile } from './CanvasTile';

const meta = {
  title: 'Drawing app/Gallery/Canvas tile',
  component: CanvasTile,
  decorators: [onSurface],
  parameters: { ...about('Pictures come from the drawing itself. A film mark shows a flipbook. A black outline shows a canvas chosen with others.'), surface: { className: 'w-72 p-6' } },
  args: { title: 'Pyramidal cell', detail: 'Today · 1040 × 700', drawing: cell(), onOpen: fn() },
} satisfies Meta<typeof CanvasTile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button'));
    await expect(args.onOpen).toHaveBeenCalled();
  },
};
export const Hills: Story = { args: { title: 'Hills at dusk', detail: '11 Dec · 1040 × 700', drawing: hills() } };
export const Rosette: Story = { args: { title: 'Twelve-fold study', detail: '16 Dec · 1040 × 700', drawing: rosette() } };
export const Flipbook: Story = {
  args: { title: 'Bird in flight', detail: '14 Dec · 8 pages', drawing: bird(), frame: 3 },
  play: async ({ canvas, userEvent, args }) => {
    const tile = canvas.getByRole('button', { name: /Flipbook.*Bird in flight/ });
    await userEvent.click(tile);
    await expect(args.onOpen).toHaveBeenCalledOnce();
  },
};
export const Chosen: Story = { args: { selected: true } };
export const Found: Story = { args: { match: 'cell' } };
export const Dark: Story = { parameters: { surface: { theme: 'dark', className: 'w-72 p-6' } } };
