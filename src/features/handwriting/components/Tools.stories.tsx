import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Tools } from './Tools';
import { StoryPages, studio } from '@/app/storybook/storyPages.fixture';

const meta = {
  title: 'Sketchbook/Tools',
  component: Tools,
  parameters: {
    ...studio,
    docs: { description: {
      component: 'Select a brush to reveal colour and width. Pan and Eraser hide brush settings. Select draws a lasso and enables deletion after a stroke is selected. Zoom and Fit drawing change the view without changing ink.',
    } },
  },
  render: () => <StoryPages/>,
} satisfies Meta<typeof Tools>;
export default meta;
type Story = StoryObj;

export const Pen: Story = {};
export const Highlighter: Story = {
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Highlighter'}));
    await userEvent.click(canvas.getByRole('button', {name: 'Ochre'}));
    await expect(canvas.getByRole('button', {name: 'Ochre'})).toHaveAttribute('aria-pressed', 'true');
  },
};
export const Lasso: Story = {
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Select'}));
    await expect(canvas.getByRole('button', {name: 'Delete selection'})).toBeDisabled();
  },
};
export const GridAndHistory: Story = {
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Grid'}));
    await expect(canvas.getByRole('button', {name: 'Undo'})).toBeEnabled();
  },
};
