import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Brush } from 'lucide-react';
import { about, dark, onSurface, touch } from '../story.fixture';
import { IconButton } from './IconButton';

const meta = {
  title: 'Drawing app/Controls/Icon button',
  component: IconButton,
  decorators: [onSurface],
  parameters: { ...about('28 px on desktop and 44 px on touch screens. Every icon has a name, shown on hover and read aloud. A black square marks what is on.') },
  args: { icon: Brush, label: 'Brush', onClick: fn() },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = { args: { pressed: false } };
export const On: Story = { args: { pressed: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Touch: Story = { args: { pressed: true }, parameters: touch };
export const Dark: Story = { args: { pressed: true }, parameters: dark };
