import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, onSurface } from '@/app/storybook/story.fixture';
import { FocusWindow } from './FocusWindow';

const meta = {
  title: 'Drawing app/Windows/Focus',
  component: FocusWindow,
  decorators: [onSurface],
  parameters: { ...about('Choose one thing to draw or start without a goal. There is no time limit by default.'), surface: { className: 'float' } },
  args: { goal: 'Left dendrites, lines only', colour: '#a85c44', onStart: fn(), onClose: fn() },
} satisfies Meta<typeof FocusWindow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '25 min' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Layers' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await userEvent.click(canvas.getByRole('switch', { name: 'Fade the other layers' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Start' }));
    await expect(args.onStart).toHaveBeenLastCalledWith({
      goal: 'Left dendrites, lines only', minutes: 25, tools: ['Brush', 'Eraser', 'Colour', 'Layers'], fadeLayers: true, showTime: true,
    });
    await userEvent.click(canvas.getByRole('button', { name: 'No limit' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Start' }));
    await expect(args.onStart).toHaveBeenLastCalledWith(expect.objectContaining({ minutes: null }));
  },
};
export const NoGoalYet: Story = {
  args: { goal: undefined },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'No limit' })).toHaveAttribute('aria-pressed','true');
    await userEvent.type(canvas.getByRole('textbox'), 'Roots');
    await expect(canvas.getByRole('button', { name: 'Start' })).toBeEnabled();
  },
};
export const Dark: Story = { parameters: { surface: { theme: 'dark', className: 'float' } } };
