import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, dark, Held, onSurface } from '@/app/storybook/story.fixture';
import { Choice } from './Choice';

const meta = {
  title: 'Drawing app/Controls/Choice',
  component: Choice,
  decorators: [onSurface],
  parameters: { ...about('For longer lists. Uses the device’s own menu, so phones show their picker.') },
  args: { label: 'Blend', options: ['Normal', 'Multiply', 'Screen'], value: 'Multiply', onChange: fn(), className: 'w-44' },
  render: (args) => (
    <Held start={args.value}>{(value, set) => <Choice {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof Choice>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Underlined: Story = {
  play: async ({ canvas, userEvent }) => {
    const choice = canvas.getByRole('combobox', { name: 'Blend' });
    await userEvent.selectOptions(choice, 'Screen');
    await expect(choice).toHaveValue('Screen');
  },
};
export const Plain: Story = {
  args: { plain: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('combobox', { name: 'Blend' })).toHaveFocus();
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Blend' })).toBeDisabled();
  },
};
export const Dark: Story = { parameters: dark };
