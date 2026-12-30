import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, dark, Held, onSurface } from '@/app/storybook/story.fixture';
import { ZoomBar } from './ZoomBar';

const meta = {
  title: 'Drawing app/Bars/Zoom',
  component: ZoomBar,
  decorators: [onSurface],
  parameters: { ...about('Press the number to go back to 100%. Zoom stays between 10% and 800%.') },
  args: { zoom: 1, onZoom: fn(), onFit: fn() },
  render: (args) => (
    <Held start={args.zoom}>{(zoom, set) => <ZoomBar {...args} zoom={zoom} onZoom={set} />}</Held>
  ),
} satisfies Meta<typeof ZoomBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom in' }));
    await expect(canvas.getByText('125%')).toHaveAttribute('title', 'Back to 100%');
    await userEvent.click(canvas.getByText('125%'));
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom out' }));
    await expect(canvas.getByText('80%')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Fit canvas' }));
    await expect(args.onFit).toHaveBeenCalled();
  },
};
export const Dark: Story = { parameters: dark };
