import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, onSurface, touch } from '@/app/storybook/story.fixture';
import { QuickMenu } from './QuickMenu';

const meta = {
  title: 'Drawing app/Bars/Quick menu',
  component: QuickMenu,
  decorators: [onSurface],
  parameters: { ...about('Opens where the pen is, from the pen button or a long touch. Every action is the same short move away.'), ...touch },
  args: { colour: '#a85c44', onSelect: fn() },
} satisfies Meta<typeof QuickMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Eraser' }));
    await expect(args.onSelect).toHaveBeenCalledWith('Eraser');
    const colour = canvas.getByRole('button', { name: 'Colour' });
    await expect(colour).toHaveAttribute('title', 'Colour');
    await userEvent.click(colour);
    await expect(args.onSelect).toHaveBeenLastCalledWith('Colour');
  },
};
export const Dark: Story = { parameters: { surface: { theme: 'dark', touch: true } } };
