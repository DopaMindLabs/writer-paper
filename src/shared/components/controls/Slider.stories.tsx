import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { about, dark, Held, onSurface, touch } from '@/app/storybook/story.fixture';
import { Slider } from './Slider';

const meta = {
  title: 'Drawing app/Controls/Slider',
  component: Slider,
  decorators: [onSurface],
  parameters: { ...about('Use wedge for sizes, centre for values that go both ways, opacity for how see-through a colour is and line for the rest. Arrow keys, Home and End work on all of them.') },
  args: { label: 'Opacity', value: 80, format: (n) => `${n}%`, onChange: fn(), className: 'w-64' },
  render: (args) => (
    <Held start={args.value}>{(value, set) => <Slider {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof Slider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Line: Story = {};
export const Wedge: Story = { args: { label: 'Size', track: 'wedge', value: 46, format: (n) => `${n} px` } };
export const Centre: Story = { args: { label: 'Hue', track: 'centre', min: -100, value: 18 } };
export const Opacity: Story = { args: { track: 'opacity', colour: '#a85c44' } };
export const HiddenLabel: Story = { args: { hideLabel: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Changing: Story = {
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider', { name: 'Opacity' });
    await fireEvent.change(slider, { target: { value: '35' } });
    await expect(slider).toHaveAttribute('aria-valuetext', '35%');
  },
};
export const Touch: Story = { parameters: touch };
export const Dark: Story = { parameters: dark };
