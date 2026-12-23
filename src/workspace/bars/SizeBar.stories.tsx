import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { about, dark, Held, onSurface, touch } from '../story.fixture';
import { SizeBar } from './SizeBar';

const meta = {
  title: 'Drawing app/Bars/Size and opacity',
  component: SizeBar,
  decorators: [onSurface],
  parameters: { ...about('Kept thin so it hides little of the drawing. The dot above each track shows the value. Arrow keys work too.') },
  args: { size: 46, opacity: 80, onSize: fn(), onOpacity: fn() },
  render: (args) => (
    <Held start={{ size: args.size, opacity: args.opacity }}>{(value, set) => (
      <SizeBar {...value} onSize={(size) => { set({ ...value, size }); }} onOpacity={(opacity) => { set({ ...value, opacity }); }} />
    )}</Held>
  ),
} satisfies Meta<typeof SizeBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const size = canvas.getByRole('slider', { name: 'Size' });
    await fireEvent.change(size, { target: { value: '80' } });
    await fireEvent.change(canvas.getByRole('slider', { name: 'Opacity' }), { target: { value: '25' } });
    await expect(size).toHaveAttribute('aria-valuetext', '80 px');
  },
};
export const Touch: Story = { parameters: touch };
export const Dark: Story = { parameters: dark };
