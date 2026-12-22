import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, dark, Held, onSurface } from '../story.fixture';
import { Switch } from './Switch';

const meta = {
  title: 'Drawing app/Controls/Switch',
  component: Switch,
  decorators: [onSurface],
  parameters: { ...about('For settings that apply at once. The whole row can be pressed.') },
  args: { label: 'Scale with the canvas', checked: true, onChange: fn() },
  render: (args) => (
    <Held start={args.checked}>{(checked, set) => <div className="w-64"><Switch {...args} checked={checked} onChange={set} /></div>}</Held>
  ),
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const On: Story = {};
export const Off: Story = {
  args: { checked: false },
  play: async ({ canvas, userEvent }) => {
    const control = canvas.getByRole('switch');
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await userEvent.click(control);
    await expect(control).not.toBeChecked();
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const Dark: Story = { parameters: dark };
