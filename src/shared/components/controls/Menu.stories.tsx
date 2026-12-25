import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Copy, Pencil, Trash2 } from '@dopamindlabs/writer-ui/icons';
import { about, dark, onSurface, touch } from '@/app/storybook/story.fixture';
import { Menu } from './Menu';

const meta = {
  title: 'Drawing app/Controls/Menu',
  component: Menu,
  decorators: [onSurface],
  parameters: { ...about('Up, Down, Home and End move between items.') },
  args: {
    label: 'Canvas options', onSelect: fn(), className: 'float w-56',
    groups: [
      [{ icon: Pencil, label: 'Rename' }, { icon: Copy, label: 'Duplicate', shortcut: '⌘J' }],
      [{ icon: Trash2, label: 'Delete' }],
    ],
  },
} satisfies Meta<typeof Menu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Keyboard: Story = {
  play: async ({ canvas, userEvent, args }) => {
    canvas.getByRole('menuitem', { name: /Rename/ }).focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: /Duplicate/ })).toHaveFocus();
    await userEvent.keyboard('{End}{ArrowDown}{ArrowUp}a');
    await expect(canvas.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    await userEvent.keyboard('{Home}{Enter}');
    await expect(args.onSelect).toHaveBeenCalledWith('Rename');
  },
};
export const Touch: Story = { parameters: touch };
export const Dark: Story = { parameters: dark };
