import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Brush } from '@dopamindlabs/writer-ui/icons';
import { about, dark, onSurface, touch } from '@/app/storybook/story.fixture';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';

const meta = {
  title: 'Drawing app/Controls/Icon button',
  component: IconButton,
  decorators: [onSurface],
  parameters: { ...about('28 px on desktop and 44 px on touch screens. The name appears after two seconds of hover or as soon as the button receives keyboard focus. A black square marks what is on.') },
  args: { variant: 'tool', icon: Brush, label: 'Brush', onClick: fn() },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {
  args: { active: false },
  play: async ({ canvas, userEvent, args }) => {
    const tool = canvas.getByRole('button', { name: 'Brush', pressed: false });
    await expect(tool).toHaveAttribute('title', 'Brush');
    tool.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
export const On: Story = { args: { active: true } };
export const Hover: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Brush' }));
    await expect(canvas.queryByRole('tooltip')).toBeNull();
    const label = await canvas.findByRole('tooltip', {}, { timeout: 3500 });
    await expect(label).toHaveTextContent('Brush');
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const Touch: Story = { args: { active: true }, parameters: touch };
export const Dark: Story = { args: { active: true }, parameters: dark };
