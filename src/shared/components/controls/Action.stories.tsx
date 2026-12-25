import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { about, dark, onSurface, touch } from '@/app/storybook/story.fixture';
import { Action } from './Action';

const meta = {
  title: 'Drawing app/Controls/Action',
  component: Action,
  decorators: [onSurface],
  parameters: { ...about('The shared Button at the sizes used in windows. One primary action at most, on the right.') },
  args: { children: 'New canvas', onClick: fn() },
} satisfies Meta<typeof Action>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Pair: Story = {
  render: () => <div className="flex gap-2.5"><Action>Share</Action><Action kind="primary">Export</Action></div>,
};
export const Disabled: Story = { args: { kind: 'primary', disabled: true } };
export const Touch: Story = { args: { kind: 'primary' }, parameters: touch };
export const Dark: Story = { ...Pair, parameters: dark };
