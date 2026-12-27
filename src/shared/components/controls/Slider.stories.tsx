import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { about, dark, Held, onSurface, touch } from '@/app/storybook/story.fixture';
import { Slider } from './Slider';

const meta = {
  title: 'Drawing app/Controls/Slider',
  component: Slider,
  decorators: [onSurface],
  parameters: { ...about('Use taper for sizes, middle for values that go both ways and line for the rest. Arrow keys, Home and End work on all of them.') },
  args: { label: 'Opacity', value: 80, format: (n) => `${n}%`, onChange: fn(), className: 'w-64' },
  render: (args) => (
    <Held start={args.value}>{(value, set) => <Slider {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof Slider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Line: Story = {};
export const Taper: Story = { args: { label: 'Size', kind: 'taper', value: 46, format: (n) => `${n} px` } };
export const Middle: Story = { args: { label: 'Hue', kind: 'middle', min: -100, value: 18 } };
export const Bare: Story = { args: { bare: true } };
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
