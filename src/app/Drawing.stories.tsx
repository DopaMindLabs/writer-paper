import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { StoryPages, studio, notes } from './storyPages';

const meta = {
  title: 'Sketchbook/Drawing',
  parameters: studio,
  render: () => <StoryPages initial={[{...notes, title:'Brush study', paper:newCanvas()}]}/>,
} satisfies Meta;
export default meta;
type Story = StoryObj;

export const Painting: Story = {};
export const LockedLayer: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Add layer'}));
    await userEvent.click(canvas.getByRole('button',{name:'Layer locked'}));
    await expect(canvas.getByRole('button',{name:'Delete layer'})).toBeDisabled();
    await expect(canvas.getByText(/unlocked layer/)).toBeVisible();
  },
};
