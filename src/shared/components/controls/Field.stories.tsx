import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, dark, Held, onSurface } from '@/app/storybook/story.fixture';
import { Field } from './Field';

const meta = {
  title: 'Drawing app/Controls/Field',
  component: Field,
  decorators: [onSurface],
  parameters: { ...about('A label over one thin line.') },
  args: { label: 'One thing to draw', value: 'Left dendrites', onChange: fn(), className: 'w-64' },
  render: (args) => (
    <Held start={String(args.value)}>{(value, set) => <Field {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Number: Story = {
  args: { type: 'number', unit: 'dpi', label: 'Resolution', value: '300' },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('spinbutton', { name: /Resolution/ });
    await userEvent.click(field);
    await expect(field).toHaveFocus();
  },
};
export const Text: Story = {
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'One thing to draw' });
    await userEvent.clear(field);
    await userEvent.type(field, 'Roots');
    await expect(field).toHaveValue('Roots');
  },
};
export const Dark: Story = { parameters: dark };
