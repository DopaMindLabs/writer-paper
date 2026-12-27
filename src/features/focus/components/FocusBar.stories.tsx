import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, onSurface } from '@/app/storybook/story.fixture';
import { FocusBar } from './FocusBar';

const meta = {
  title: 'Drawing app/Bars/Focus bar',
  component: FocusBar,
  decorators: [onSurface],
  parameters: { ...about('Replaces the top bar during focus. Shows the one goal and a thin line for time.'), layout: 'fullscreen', surface: { pad: false } },
  args: { goal: 'Left dendrites, lines only', progress: 0.4, onEnd: fn() },
} satisfies Meta<typeof FocusBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Timed: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
    await userEvent.click(canvas.getByRole('button', { name: 'End focus' }));
    await expect(args.onEnd).toHaveBeenCalled();
  },
};
export const NoLimit: Story = { args: { progress: undefined } };
export const Dark: Story = { parameters: { surface: { pad: false, theme: 'dark' } } };
