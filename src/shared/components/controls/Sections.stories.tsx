import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, dark, Held, onSurface } from '@/app/storybook/story.fixture';
import { Sections } from './Sections';

const meta = {
  title: 'Drawing app/Controls/Sections',
  component: Sections,
  decorators: [onSurface],
  parameters: { ...about('Moves between parts of a panel. Down the side of a window, or across the top where space is short.') },
  args: { label: 'Brush sets', items: ['Recent', 'Pencils', 'Pens', 'Markers'], value: 'Recent', onChange: fn() },
  render: (args) => (
    <Held start={args.value}>{(value, set) => <Sections {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof Sections>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Side: Story = { args: { className: 'w-44' } };
export const Across: Story = {
  args: { across: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Pens' }));
    await expect(canvas.getByRole('button', { name: 'Pens' })).toHaveAttribute('aria-current', 'true');
  },
};
export const Dark: Story = { args: { className: 'w-44' }, parameters: dark };
