import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, onSurface } from '../story.fixture';
import { MoreMenu } from './MoreMenu';

const meta = {
  title: 'Drawing app/Panels/More menu',
  component: MoreMenu,
  decorators: [onSurface],
  parameters: { ...about('Type to find a tool. Hide Export where the top bar already has it.'), surface: { className: 'float w-56' } },
  args: { onSelect: fn(), hide: ['Export'] },
} satisfies Meta<typeof MoreMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('menuitem', { name: 'Preferences' }));
    await expect(args.onSelect).toHaveBeenCalledWith('Preferences');
  },
};
export const Phone: Story = {
  args: { hide: ['Canvas size'] },
  parameters: { surface: { touch: true, className: 'float w-[390px]' } },
};
export const Searching: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'flip');
    await expect(canvas.getAllByRole('menuitem')).toHaveLength(1);
  },
};
export const NothingFound: Story = {
  args: { hide: undefined },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'spoon');
    await expect(canvas.getByRole('status')).toHaveTextContent('Nothing called “spoon”.');
  },
};
export const Dark: Story = { parameters: { surface: { theme: 'dark', className: 'float w-56' } } };
