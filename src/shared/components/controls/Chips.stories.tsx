import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, dark, Held, onSurface, touch } from '@/app/storybook/story.fixture';
import { Chips } from './Chips';

const meta = {
  title: 'Drawing app/Controls/Chips',
  component: Chips,
  decorators: [onSurface],
  parameters: { ...about('A short row of choices. Pass one value for a single choice, or a list when several can be on.') },
  args: { label: 'For', options: ['15 min', '25 min', '45 min', 'No limit'], value: '25 min', onChange: fn() },
  render: (args) => (
    <Held start={args.value}>{(value, set) => <Chips {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof Chips>;
export default meta;
type Story = StoryObj<typeof meta>;

export const OneChoice: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '45 min' }));
    await expect(canvas.getByRole('button', { name: '45 min' })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: '25 min' })).toHaveAttribute('aria-pressed', 'false');
  },
};
export const Several: Story = { args: { label: 'Effects', options: ['Blur', 'Sharpen', 'Greyscale'], value: ['Blur', 'Greyscale'] } };
export const Touch: Story = { parameters: touch };
export const Dark: Story = { parameters: dark };
