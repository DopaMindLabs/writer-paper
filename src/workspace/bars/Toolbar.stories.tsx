import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { standardTools, phoneTools } from '../tools';
import { about, dark, Held, onSurface, touch } from '../story.fixture';
import { Toolbar } from './Toolbar';

const meta = {
  title: 'Drawing app/Bars/Toolbar',
  component: Toolbar,
  decorators: [onSurface],
  parameters: { ...about('Sits at the bottom on desktop. On tablets it stands in one column on the left, or on the right for left-handed drawing. Long tool lists can be changed in Preferences.') },
  args: { tool: 'brush', colour: '#a85c44', canUndo: true, onTool: fn(), onColour: fn(), onUndo: fn(), onRedo: fn() },
  render: (args) => (
    <Held start={args.tool}>{(tool, set) => <Toolbar {...args} tool={tool} onTool={set} />}</Held>
  ),
} satisfies Meta<typeof Toolbar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Eraser' }));
    await expect(canvas.getByRole('button', { name: 'Eraser' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await expect(args.onUndo).toHaveBeenCalled();
    await expect(canvas.getByRole('button', { name: 'Redo' })).toBeDisabled();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'Brush' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('button', { name: 'Undo' })).toHaveFocus();
  },
};
export const Tablet: Story = { args: { upright: true, labelled:true, tools:[...standardTools,'hand'], finger:true, onFinger:fn(), className:'w-[70px]' }, parameters: touch };
export const Phone: Story = { args: { tools: phoneTools, onMore:fn(), onLayers:fn() }, parameters: touch };
export const ColourOpen: Story = { args: { colourOpen: true } };
export const Dark: Story = { parameters: dark };
export const Focus: Story = {args:{tools:['brush','eraser'],hideColour:true,hideHistory:true}};
